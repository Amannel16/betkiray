import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import { fetchRoomById, type RoomWithContact } from "@/lib/rooms";
import { useSeo } from "@/lib/seo";
import { useFavorites } from "@/hooks/useFavorites";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  MapPin,
  Maximize,
  BedDouble,
  Bath,
  Heart,
  Share2,
  ChevronLeft,
  ChevronRight,
  User,
  Mail,
  Phone,
  Wifi,
  Car,
  Wind,
  UtensilsCrossed,
  Waves,
  Dumbbell,
  Video,
  Shield,
  Armchair,
  PawPrint,
  Droplets,
  TreePine,
} from "lucide-react";
import { cn } from "@/lib/utils";
import ScheduleViewingDialog from "@/components/rooms/ScheduleViewingDialog";
import ReportListingDialog from "@/components/rooms/ReportListingDialog";
import MessageOwnerButton from "@/components/rooms/MessageOwnerButton";
import RoomMap from "@/components/rooms/RoomMap";

const facilityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  WiFi: Wifi,
  Parking: Car,
  "Air Conditioning": Wind,
  Kitchen: UtensilsCrossed,
  "Swimming Pool": Waves,
  "Gym Access": Dumbbell,
  Security: Shield,
  Furnished: Armchair,
  "Pet Friendly": PawPrint,
  "Water Heater": Droplets,
  Balcony: TreePine,
  "Washing Machine": Waves,
};

const RoomDetail = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [room, setRoom] = useState<RoomWithContact | null>(null);
  const [loading, setLoading] = useState(true);

  const isLiked = room ? isFavorite(room.id) : false;

  useSeo({
    title: room?.title,
    description: room?.shortDescription || room?.description,
    image: room?.images[0]?.url,
    url: window.location.href,
  });

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchRoomById(id).then((r) => {
      setRoom(r);
      setLoading(false);
    });
  }, [id]);

  const handleShare = async () => {
    const url = window.location.href;
    const shareData = {
      title: room?.title ?? "Room listing",
      text: room?.shortDescription ?? "Check out this room on YegnaBet",
      url,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
    } catch (err) {
      // user cancelled or share failed — fall through to clipboard
    }
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied", description: "Room link copied to clipboard." });
    } catch {
      toast({ title: "Share unavailable", description: url });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8 space-y-6">
          <Skeleton className="h-[400px] w-full rounded-xl" />
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-32 w-full" />
        </main>
        <Footer />
        <MobileNav />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Room Not Found</h1>
            <Link to="/rooms">
              <Button>Back to Rooms</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % room.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + room.images.length) % room.images.length);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 pb-24 md:pb-0">
        {/* Image Gallery */}
        <div className="relative bg-muted">
          <div className="container py-4">
            <Link
              to="/rooms"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to listings
            </Link>
          </div>

          <div className="relative aspect-[16/9] md:aspect-[21/9] max-h-[600px]">
            <img
              src={room.images[currentImageIndex]?.url}
              alt={room.images[currentImageIndex]?.description}
              className="w-full h-full object-cover"
            />

            {/* Navigation Arrows */}
            {room.images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Image Counter */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-card/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm">
              {currentImageIndex + 1} / {room.images.length}
            </div>

            {/* Action Buttons */}
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                type="button"
                onClick={() => room && toggleFavorite(room.id)}
                aria-label={isLiked ? "Remove from favorites" : "Add to favorites"}
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                  isLiked
                    ? "bg-primary text-primary-foreground"
                    : "bg-card/90 backdrop-blur-sm hover:bg-card"
                )}
              >
                <Heart className={cn("w-5 h-5", isLiked && "fill-current")} />
              </button>
              <button
                onClick={handleShare}
                aria-label="Share listing"
                className="w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Thumbnail Strip */}
          {room.images.length > 1 && (
            <div className="container py-4">
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {room.images.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setCurrentImageIndex(index)}
                    className={cn(
                      "flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all",
                      index === currentImageIndex
                        ? "border-primary"
                        : "border-transparent opacity-70 hover:opacity-100"
                    )}
                  >
                    <img
                      src={image.url}
                      alt={image.description}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="container py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Title & Location */}
              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">
                      {room.title}
                    </h1>
                    <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{room.location.area}, {room.location.city}</span>
                    </div>
                  </div>
                  <Badge
                    variant={room.isAvailable ? "default" : "secondary"}
                    className={cn(
                      room.isAvailable
                        ? "bg-success text-success-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {room.isAvailable ? "Available" : "Rented"}
                  </Badge>
                </div>

                {/* Stats */}
                <div className="flex flex-wrap gap-4 p-4 bg-muted rounded-xl">
                  <div className="flex items-center gap-2">
                    <Maximize className="w-5 h-5 text-primary" />
                    <div>
                      <div className="font-semibold">{room.size} m²</div>
                      <div className="text-xs text-muted-foreground">Size</div>
                    </div>
                  </div>
                  <div className="w-px bg-border" />
                  <div className="flex items-center gap-2">
                    <BedDouble className="w-5 h-5 text-primary" />
                    <div>
                      <div className="font-semibold">{room.rooms}</div>
                      <div className="text-xs text-muted-foreground">
                        {room.rooms === 1 ? "Room" : "Rooms"}
                      </div>
                    </div>
                  </div>
                  <div className="w-px bg-border" />
                  <div className="flex items-center gap-2">
                    <Bath className="w-5 h-5 text-primary" />
                    <div>
                      <div className="font-semibold">{room.bathrooms}</div>
                      <div className="text-xs text-muted-foreground">
                        {room.bathrooms === 1 ? "Bathroom" : "Bathrooms"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h2 className="font-semibold text-lg text-foreground mb-3">Description</h2>
                <p className="text-muted-foreground leading-relaxed">{room.description}</p>
              </div>

              {/* Video Tour */}
              {room.videoUrl && (
                <div>
                  <h2 className="font-semibold text-lg text-foreground mb-3 flex items-center gap-2">
                    <Video className="w-5 h-5 text-primary" /> Video Tour
                  </h2>
                  <div className="rounded-xl overflow-hidden border border-border bg-black max-w-2xl">
                    <video src={room.videoUrl} controls className="w-full max-h-96" />
                  </div>
                </div>
              )}

              {/* Facilities */}
              <div>
                <h2 className="font-semibold text-lg text-foreground mb-4">Facilities</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {room.facilities.map((facility) => {
                    const Icon = facilityIcons[facility] || Shield;
                    return (
                      <div
                        key={facility}
                        className="flex items-center gap-3 p-3 bg-muted rounded-lg"
                      >
                        <Icon className="w-5 h-5 text-primary" />
                        <span className="text-sm text-foreground">{facility}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Location Map */}
              {room.latitude != null && room.longitude != null && (
                <div>
                  <h2 className="font-semibold text-lg text-foreground mb-4">Location</h2>
                  <RoomMap
                    points={[
                      {
                        id: room.id,
                        title: room.title,
                        price: room.price,
                        latitude: room.latitude,
                        longitude: room.longitude,
                      },
                    ]}
                    height="320px"
                  />
                </div>
              )}

              {/* Image Descriptions */}
              <div>
                <h2 className="font-semibold text-lg text-foreground mb-4">Photo Details</h2>
                <div className="space-y-3">
                  {room.images.map((image, index) => (
                    <div
                      key={image.id}
                      className="flex items-center gap-4 p-3 bg-muted rounded-lg"
                    >
                      <img
                        src={image.url}
                        alt={image.description}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div>
                        <div className="text-sm font-medium text-foreground">
                          Photo {index + 1}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {image.description}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                {/* Price Card */}
                <div className="bg-card rounded-xl border border-border p-6 shadow-soft">
                  <div className="text-center mb-6">
                    <div className="text-3xl font-bold text-foreground">
                      {room.price.toLocaleString()} Birr
                    </div>
                    <div className="text-muted-foreground">per month</div>
                  </div>

                  {room.isAvailable ? (
                    room.ownerPhone ? (
                      <a href={`tel:${room.ownerPhone}`}>
                        <Button variant="hero" size="lg" className="w-full">
                          <Phone className="w-4 h-4" />
                          Call Owner
                        </Button>
                      </a>
                    ) : (
                      <Button variant="hero" size="lg" className="w-full" disabled>
                        Contact Owner
                      </Button>
                    )
                  ) : (
                    <Button disabled size="lg" className="w-full">
                      Currently Rented
                    </Button>
                  )}

                  {room.isAvailable && (
                    <div className="mt-3 space-y-2">
                      <MessageOwnerButton roomId={room.id} ownerId={room.ownerId} />
                      <ScheduleViewingDialog roomId={room.id} />
                    </div>
                  )}
                  <div className="mt-2">
                    <ReportListingDialog roomId={room.id} />
                  </div>
                </div>

                {/* Owner Card */}
                <div className="bg-card rounded-xl border border-border p-6 shadow-soft">
                  <h3 className="font-semibold text-foreground mb-4">Listed by</h3>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                      <User className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <div>
                      <div className="font-medium text-foreground">{room.ownerName}</div>
                      <div className="text-sm text-muted-foreground">Room Owner</div>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    {room.ownerPhone ? (
                      <a
                        href={`tel:${room.ownerPhone}`}
                        className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
                      >
                        <Phone className="w-4 h-4 text-primary" />
                        <span>{room.ownerPhone}</span>
                      </a>
                    ) : (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="w-4 h-4" />
                        <span>Phone not provided</span>
                      </div>
                    )}
                    {room.ownerEmail && (
                      <a
                        href={`mailto:${room.ownerEmail}`}
                        className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
                      >
                        <Mail className="w-4 h-4 text-primary" />
                        <span className="break-all">{room.ownerEmail}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
};

export default RoomDetail;
