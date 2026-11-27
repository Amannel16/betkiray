import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, Upload, Loader2, Video } from "lucide-react";
import { api } from "@/lib/api";
import { uploadDirectToStorage } from "@/lib/storageUpload";
import { useToast } from "@/hooks/use-toast";

interface RoomFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  initialData?: {
    id: string;
    title: string;
    description: string;
    shortDescription?: string;
    short_description?: string;
    size: number;
    roomsCount?: number;
    rooms_count?: number;
    bathrooms: number;
    price: number;
    city?: string;
    area?: string;
    location?: { city: string; area: string };
    facilities: string[];
    latitude?: number | null;
    longitude?: number | null;
    videoUrl?: string | null;
    images?: { id: string; url: string; description?: string | null; display_order?: number }[];
  };
}

const FACILITY_OPTIONS = [
  "WiFi", "Air Conditioning", "Parking", "Kitchen", "Washing Machine",
  "Water Heater", "Furnished", "Balcony", "Security", "Gym Access",
  "Swimming Pool", "Pet Friendly", "Utilities Included"
];

const RoomForm = ({ onSuccess, onCancel, initialData }: RoomFormProps) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  const initialCity = initialData?.location?.city || initialData?.city || "";
  const initialArea = initialData?.location?.area || initialData?.area || "";
  const initialShortDesc = initialData?.shortDescription || initialData?.short_description || "";
  const initialRooms = initialData?.roomsCount ?? initialData?.rooms_count ?? 1;

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    shortDescription: initialShortDesc,
    size: initialData?.size || 0,
    roomsCount: initialRooms,
    bathrooms: initialData?.bathrooms || 1,
    price: initialData?.price || 0,
    city: initialCity,
    area: initialArea,
    facilities: initialData?.facilities || [] as string[],
    latitude: initialData?.latitude !== undefined && initialData?.latitude !== null ? String(initialData.latitude) : "",
    longitude: initialData?.longitude !== undefined && initialData?.longitude !== null ? String(initialData.longitude) : "",
  });

  const [images, setImages] = useState<{ file?: File; url: string; description: string; id?: string }[]>(
    initialData?.images?.map((img) => ({
      id: img.id,
      url: img.url,
      description: img.description || ""
    })) || []
  );

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>(initialData?.videoUrl || "");
  const [uploadProgress, setUploadProgress] = useState<string>("");

  const handleFacilityToggle = (facility: string) => {
    setFormData((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter((f) => f !== facility)
        : [...prev.facilities, facility],
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const validImages: { file: File; url: string; description: string }[] = [];
    for (const file of Array.from(files)) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Image too large",
          description: `"${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)}MB. Images must be strictly under 5MB.`,
          variant: "destructive",
        });
        continue;
      }
      validImages.push({
        file,
        url: URL.createObjectURL(file),
        description: "",
      });
    }

    if (validImages.length > 0) {
      setImages((prev) => [...prev, ...validImages]);
    }
    // reset input
    e.target.value = "";
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 200 * 1024 * 1024) {
      toast({
        title: "Video too large",
        description: `"${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)}MB. Videos must be under 200MB maximum.`,
        variant: "destructive",
      });
      return;
    }

    setVideoFile(file);
    setVideoUrl(URL.createObjectURL(file));
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeVideo = () => {
    setVideoFile(null);
    setVideoUrl("");
  };

  const updateImageDescription = (index: number, description: string) => {
    setImages((prev) =>
      prev.map((img, i) => (i === index ? { ...img, description } : img))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        shortDescription: formData.shortDescription,
        size: Number(formData.size),
        roomsCount: Number(formData.roomsCount),
        bathrooms: Number(formData.bathrooms),
        price: Number(formData.price),
        city: formData.city,
        area: formData.area,
        facilities: formData.facilities,
        latitude: formData.latitude === "" ? null : Number(formData.latitude),
        longitude: formData.longitude === "" ? null : Number(formData.longitude),
      };

      let roomId = initialData?.id;

      if (roomId) {
        // Update existing room
        const res = await api.patch(`/rooms/${roomId}`, payload);
        if (!res.success) {
          throw new Error(res.message || "Failed to update room listing");
        }

        // Delete removed images
        if (initialData?.images) {
          const remainingIds = new Set(images.filter((img) => img.id).map((img) => img.id));
          const removed = initialData.images.filter((img) => !remainingIds.has(img.id));
          for (const img of removed) {
            try {
              await api.delete(`/rooms/${roomId}/images/${img.id}`);
            } catch (err) {
              console.warn("Failed to delete image:", err);
            }
          }
        }
      } else {
        // Create new room
        const res = await api.post<{ id: string }>("/rooms", payload);
        if (!res.success || !res.data) {
          throw new Error(res.message || "Failed to create room listing");
        }
        roomId = res.data.id;
      }

      // Upload new image files directly to Cloudflare R2
      const newFiles = images
        .filter((img) => img.file && img.file instanceof File)
        .map((img) => img.file as File);

      if (newFiles.length > 0 && roomId) {
        setUploadingImages(true);
        const directImages = [];
        for (let i = 0; i < newFiles.length; i++) {
          const file = newFiles[i];
          setUploadProgress(`Uploading image ${i + 1} of ${newFiles.length}...`);
          const { publicUrl } = await uploadDirectToStorage(file, { folder: "rooms" });
          directImages.push({
            url: publicUrl,
            description: "",
          });
        }
        await api.post(`/rooms/${roomId}/images/direct`, { images: directImages });
      }

      // Upload video tour directly to Cloudflare R2 if selected
      if (videoFile && roomId) {
        setUploadingImages(true);
        setUploadProgress("Uploading video tour to Cloudflare R2...");
        const { publicUrl } = await uploadDirectToStorage(videoFile, {
          folder: "rooms",
          onProgress: (p) => setUploadProgress(`Uploading video tour: ${p}%`),
        });
        await api.patch(`/rooms/${roomId}/video`, { videoUrl: publicUrl });
      }

      toast({
        title: initialData ? "Room updated!" : "Room created!",
        description: initialData
          ? "Your room listing has been updated."
          : "Your room listing is pending admin approval.",
      });

      onSuccess();
    } catch (error: unknown) {
      console.error("Error saving room:", error);
      const msg = error instanceof Error ? error.message : "Failed to save room";
      toast({
        title: "Error",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setUploadingImages(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Modern Studio in Bole"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="shortDescription">Short Description</Label>
            <Input
              id="shortDescription"
              value={formData.shortDescription}
              onChange={(e) => setFormData((prev) => ({ ...prev, shortDescription: e.target.value }))}
              placeholder="Brief summary for listings (max 200 chars)"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Full Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Detailed description of the room and amenities..."
              rows={4}
              required
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Room Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="size">Size (sqm)</Label>
            <Input
              id="size"
              type="number"
              min="1"
              value={formData.size || ""}
              onChange={(e) => setFormData((prev) => ({ ...prev, size: parseInt(e.target.value) || 0 }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="roomsCount">Rooms</Label>
            <Input
              id="roomsCount"
              type="number"
              min="1"
              value={formData.roomsCount}
              onChange={(e) => setFormData((prev) => ({ ...prev, roomsCount: parseInt(e.target.value) || 1 }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bathrooms">Bathrooms</Label>
            <Input
              id="bathrooms"
              type="number"
              min="1"
              value={formData.bathrooms}
              onChange={(e) => setFormData((prev) => ({ ...prev, bathrooms: parseInt(e.target.value) || 1 }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Monthly Rent (Birr)</Label>
            <Input
              id="price"
              type="number"
              min="0"
              step="0.01"
              value={formData.price || ""}
              onChange={(e) => setFormData((prev) => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
              required
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Location</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              value={formData.city}
              onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))}
              placeholder="e.g., Addis Ababa"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="area">Area/Neighborhood</Label>
            <Input
              id="area"
              value={formData.area}
              onChange={(e) => setFormData((prev) => ({ ...prev, area: e.target.value }))}
              placeholder="e.g., Bole, Kazanchis, Piassa"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="latitude">Latitude (optional, for map)</Label>
            <Input
              id="latitude"
              type="number"
              step="any"
              value={formData.latitude}
              onChange={(e) => setFormData((prev) => ({ ...prev, latitude: e.target.value }))}
              placeholder="e.g., 9.0192"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="longitude">Longitude (optional, for map)</Label>
            <Input
              id="longitude"
              type="number"
              step="any"
              value={formData.longitude}
              onChange={(e) => setFormData((prev) => ({ ...prev, longitude: e.target.value }))}
              placeholder="e.g., 38.7525"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Facilities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {FACILITY_OPTIONS.map((facility) => (
              <Badge
                key={facility}
                variant={formData.facilities.includes(facility) ? "default" : "outline"}
                className="cursor-pointer transition-colors"
                onClick={() => handleFacilityToggle(facility)}
              >
                {facility}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Images</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Label
              htmlFor="images"
              className="flex items-center gap-2 px-4 py-2 border border-dashed border-border rounded-lg cursor-pointer hover:bg-muted transition-colors"
            >
              <Upload className="w-4 h-4" />
              Upload Images
            </Label>
            <Input
              id="images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={handleImageUpload}
            />
            <span className="text-sm text-muted-foreground">
              {images.length} image(s) selected
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Strict limit: Maximum 5MB per image. Allowed formats: JPEG, PNG, WebP. Files upload directly to Cloudflare R2 storage without consuming server memory.
          </p>

          {images.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((image, index) => (
                <div key={index} className="relative group">
                  <img
                    src={image.url}
                    alt={`Room image ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 p-1 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <Input
                    placeholder="Image description..."
                    value={image.description}
                    onChange={(e) => updateImageDescription(index, e.target.value)}
                    className="mt-2 text-sm"
                  />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Video className="w-4 h-4 text-primary" />
            Video Tour (Optional)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Label
              htmlFor="video"
              className="flex items-center gap-2 px-4 py-2 border border-dashed border-border rounded-lg cursor-pointer hover:bg-muted transition-colors"
            >
              <Upload className="w-4 h-4" />
              Upload Video Tour
            </Label>
            <Input
              id="video"
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              className="hidden"
              onChange={handleVideoUpload}
            />
            <span className="text-sm text-muted-foreground">
              {videoUrl ? "1 video selected" : "No video selected"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Strict limit: Maximum 200MB video. Allowed formats: MP4, WebM, MOV.
          </p>

          {videoUrl && (
            <div className="relative inline-block max-w-sm rounded-lg overflow-hidden border border-border">
              <video src={videoUrl} controls className="max-h-48 rounded-lg w-full" />
              <button
                type="button"
                onClick={removeVideo}
                className="absolute top-2 right-2 p-1 bg-destructive text-destructive-foreground rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {uploadingImages ? (uploadProgress || "Uploading media...") : initialData ? "Update Room" : "Create Room"}
        </Button>
      </div>
    </form>
  );
};

export default RoomForm;
