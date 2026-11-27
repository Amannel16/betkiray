import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  DollarSign,
  MapPin,
  Calendar,
  Sparkles,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Upload,
  Video,
} from "lucide-react";
import { uploadDirectToStorage } from "@/lib/storageUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  RoommateListing,
  RoommateListingType,
  RoommateAccommodationType,
  RoommateProfileCategory,
} from "../types";
import { roommatesApi } from "../services/roommatesApi";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { SafetyGuidanceBanner } from "./SafetyGuidanceBanner";

interface RoommateListingFormProps {
  initialData?: RoommateListing;
  isEdit?: boolean;
}

const ETHIOPIAN_CITIES = [
  "Addis Ababa",
  "Hawassa",
  "Adama (Nazret)",
  "Bahir Dar",
  "Mekelle",
  "Dire Dawa",
  "Bishoftu",
  "Gondar",
];

const ADDIS_SUBCITIES = [
  "Bole",
  "Yeka",
  "Kirkos",
  "Arada",
  "Lideta",
  "Nifas Silk-Lafto",
  "Kolfe Keranio",
  "Gullele",
  "Akaky Kaliti",
  "Addis Ketema",
  "Lemi Kura",
];

export const RoommateListingForm: React.FC<RoommateListingFormProps> = ({
  initialData,
  isEdit = false,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [listingType, setListingType] = useState<RoommateListingType>(
    initialData?.listingType || RoommateListingType.OFFERING_SHARED_ROOM
  );
  const [profileCategory, setProfileCategory] = useState<RoommateProfileCategory>(
    initialData?.profileCategory || RoommateProfileCategory.WORKING_PROFESSIONAL
  );
  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(initialData?.description || "");

  // Financials
  const [totalMonthlyRent, setTotalMonthlyRent] = useState<number>(
    initialData?.totalMonthlyRent || 12000
  );
  const [monthlyContribution, setMonthlyContribution] = useState<number>(
    initialData?.monthlyContribution || 6000
  );
  const [utilitiesIncluded, setUtilitiesIncluded] = useState<boolean>(
    initialData?.utilitiesIncluded ?? false
  );
  const [estimatedUtilities, setEstimatedUtilities] = useState<number>(
    initialData?.estimatedUtilities ?? 1000
  );
  const [securityDeposit, setSecurityDeposit] = useState<number>(
    initialData?.securityDeposit ?? 6000
  );
  const [splitRule, setSplitRule] = useState<string>(initialData?.splitRule || "EQUAL");

  // Location & Property
  const [city, setCity] = useState(initialData?.city || "Addis Ababa");
  const [subcity, setSubcity] = useState(initialData?.subcity || "Bole");
  const [woreda, setWoreda] = useState(initialData?.woreda || "");
  const [kebele, setKebele] = useState(initialData?.kebele || "");
  const [specificArea, setSpecificArea] = useState(initialData?.specificArea || "");
  const [accommodationType, setAccommodationType] = useState<RoommateAccommodationType>(
    initialData?.accommodationType || RoommateAccommodationType.PRIVATE_ROOM
  );

  // Amenities
  const [isFurnished, setIsFurnished] = useState(initialData?.isFurnished ?? false);
  const [hasPrivateBathroom, setHasPrivateBathroom] = useState(
    initialData?.hasPrivateBathroom ?? false
  );
  const [hasWifi, setHasWifi] = useState(initialData?.hasWifi ?? true);
  const [hasParking, setHasParking] = useState(initialData?.hasParking ?? false);
  const [hasKitchenAccess, setHasKitchenAccess] = useState(
    initialData?.hasKitchenAccess ?? true
  );
  const [hasLaundry, setHasLaundry] = useState(initialData?.hasLaundry ?? true);
  const [hasWaterReserve, setHasWaterReserve] = useState(
    initialData?.hasWaterReserve ?? true
  );
  const [hasBackupGenerator, setHasBackupGenerator] = useState(
    initialData?.hasBackupGenerator ?? false
  );

  // Occupancy & Availability
  const [occupantsCurrent, setOccupantsCurrent] = useState<number>(
    initialData?.occupantsCurrent ?? 1
  );
  const [occupantsTotal, setOccupantsTotal] = useState<number>(
    initialData?.occupantsTotal ?? 2
  );
  const [availableFrom, setAvailableFrom] = useState(
    initialData?.availableFrom
      ? new Date(initialData.availableFrom).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0]
  );
  const [leaseDurationMonths, setLeaseDurationMonths] = useState<number>(
    initialData?.leaseDurationMonths ?? 6
  );
  const [isNegotiable, setIsNegotiable] = useState(initialData?.isNegotiable ?? false);

  // Lifestyle Preferences
  const [preferredGender, setPreferredGender] = useState<string>(
    initialData?.preferences?.preferredGender || "Any"
  );
  const [smokingAllowed, setSmokingAllowed] = useState(
    initialData?.preferences?.smokingAllowed ?? false
  );
  const [petsAllowed, setPetsAllowed] = useState(
    initialData?.preferences?.petsAllowed ?? false
  );
  const [cleanlinessLevel, setCleanlinessLevel] = useState<string>(
    initialData?.preferences?.cleanlinessLevel || "MODERATE"
  );
  const [sleepSchedule, setSleepSchedule] = useState<string>(
    initialData?.preferences?.sleepSchedule || "FLEXIBLE"
  );
  const [guestPolicy, setGuestPolicy] = useState<string>(
    initialData?.preferences?.guestPolicy || "Weekends only or with notice"
  );
  const [studyOrWorkHabits, setStudyOrWorkHabits] = useState<string>(
    initialData?.preferences?.studyOrWorkHabits || "Quiet during evenings"
  );

  // Images & Video
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [images, setImages] = useState<string[]>(
    initialData?.images && initialData.images.length > 0
      ? initialData.images
      : [
          "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
        ]
  );
  const [videoUrl, setVideoUrl] = useState<string>(initialData?.videoUrl || "");
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [mediaUploadStatus, setMediaUploadStatus] = useState("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`"${file.name}" exceeds 5MB limit. Please choose images under 5MB.`);
        return;
      }
    }

    try {
      setIsUploadingMedia(true);
      const newUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setMediaUploadStatus(`Uploading image ${i + 1} of ${files.length} to Cloudflare R2...`);
        const { publicUrl } = await uploadDirectToStorage(file, { folder: "roommates" });
        newUrls.push(publicUrl);
      }
      setImages((prev) => [...prev, ...newUrls]);
      toast.success("Images uploaded directly to Cloudflare R2!");
    } catch (err: any) {
      toast.error(err.message || "Failed to upload image");
    } finally {
      setIsUploadingMedia(false);
      setMediaUploadStatus("");
      e.target.value = "";
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 200 * 1024 * 1024) {
      toast.error(`"${file.name}" exceeds 200MB limit. Videos must be under 200MB.`);
      return;
    }

    try {
      setIsUploadingMedia(true);
      setMediaUploadStatus("Uploading video directly to Cloudflare R2...");
      const { publicUrl } = await uploadDirectToStorage(file, {
        folder: "roommates",
        onProgress: (p) => setMediaUploadStatus(`Uploading video tour: ${p}%`),
      });
      setVideoUrl(publicUrl);
      toast.success("Video uploaded directly to Cloudflare R2!");
    } catch (err: any) {
      toast.error(err.message || "Failed to upload video");
    } finally {
      setIsUploadingMedia(false);
      setMediaUploadStatus("");
      e.target.value = "";
    }
  };

  const handleAddImage = () => {
    if (!imageUrlInput.trim()) return;
    setImages([...images, imageUrlInput.trim()]);
    setImageUrlInput("");
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || title.length < 5) {
      toast.error("Please enter a descriptive title (at least 5 characters)");
      return;
    }
    if (!description.trim() || description.length < 20) {
      toast.error("Please write a detailed description (at least 20 characters)");
      return;
    }
    if (monthlyContribution <= 0) {
      toast.error("Monthly contribution must be greater than 0 ETB");
      return;
    }
    if (monthlyContribution > totalMonthlyRent) {
      toast.error("Monthly contribution cannot exceed total monthly rent");
      return;
    }
    if (occupantsCurrent >= occupantsTotal && listingType === RoommateListingType.OFFERING_SHARED_ROOM) {
      toast.error("Total occupants must be greater than current occupants to offer a space");
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        listingType,
        profileCategory,
        title,
        description,
        city,
        subcity: subcity || undefined,
        woreda: woreda || undefined,
        kebele: kebele || undefined,
        specificArea: specificArea || undefined,
        totalMonthlyRent: Number(totalMonthlyRent),
        monthlyContribution: Number(monthlyContribution),
        utilitiesIncluded,
        estimatedUtilities: utilitiesIncluded ? 0 : Number(estimatedUtilities || 0),
        securityDeposit: Number(securityDeposit || 0),
        splitRule,
        accommodationType,
        bedroomCount: 1,
        bathroomCount: 1,
        isFurnished,
        hasPrivateBathroom,
        hasWifi,
        hasParking,
        hasKitchenAccess,
        hasLaundry,
        hasWaterReserve,
        hasBackupGenerator,
        occupantsCurrent: Number(occupantsCurrent),
        occupantsTotal: Number(occupantsTotal),
        availableFrom: new Date(availableFrom).toISOString(),
        leaseDurationMonths: Number(leaseDurationMonths),
        isNegotiable,
        images,
        videoUrl: videoUrl || undefined,
        preferences: {
          preferredGender: preferredGender === "Any" ? null : preferredGender,
          smokingAllowed,
          petsAllowed,
          drinkingAllowed: false,
          cleanlinessLevel,
          sleepSchedule,
          dietaryPreference: null,
          workStatus: profileCategory,
          guestPolicy,
          studyOrWorkHabits,
          languagesSpoken: ["Amharic", "English"],
          ageRangeMin: 18,
          ageRangeMax: 45,
        },
      };

      if (isEdit && initialData) {
        await roommatesApi.updateListing(initialData.id, payload);
        toast.success(t("roommates.listingUpdated", "Listing updated successfully!"));
        navigate(`/roommates/${initialData.id}`);
      } else {
        const created = await roommatesApi.createListing(payload);
        toast.success(t("roommates.listingCreated", "Listing submitted for review!"));
        navigate(`/roommates/${created.id}`);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to save roommate listing");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto">
      <SafetyGuidanceBanner />

      {/* 1. Category Selection */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" />
            {t("roommates.form.catProfile", "1. Listing Category & Profile")}
          </CardTitle>
          <CardDescription className="text-xs">
            {t("roommates.form.catProfileDesc", "Choose whether you already have a room to share or are searching for one.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs
            value={listingType}
            onValueChange={(val) => setListingType(val as RoommateListingType)}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value={RoommateListingType.OFFERING_SHARED_ROOM} className="text-xs sm:text-sm">
                {t("roommates.form.haveRoomTab", "🏠 I have a room (Offering Room)")}
              </TabsTrigger>
              <TabsTrigger value={RoommateListingType.SEEKING_ROOMMATE} className="text-xs sm:text-sm">
                {t("roommates.form.needRoomTab", "🔍 I need a room (Seeking Room)")}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">{t("roommates.form.profileCategory", "Your Profile Category")}</Label>
              <Select
                value={profileCategory}
                onValueChange={(v) => setProfileCategory(v as RoommateProfileCategory)}
              >
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={RoommateProfileCategory.WORKING_PROFESSIONAL}>
                    {t("roommates.form.profWorking", "Working Professional")}
                  </SelectItem>
                  <SelectItem value={RoommateProfileCategory.STUDENT}>
                    {t("roommates.form.profStudent", "University Student")}
                  </SelectItem>
                  <SelectItem value={RoommateProfileCategory.FREELANCER}>
                    {t("roommates.form.profFreelancer", "Freelancer / Remote")}
                  </SelectItem>
                  <SelectItem value={RoommateProfileCategory.OTHER}>
                    {t("roommates.form.profOther", "Other / General")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">{t("roommates.form.accType", "Accommodation Type")}</Label>
              <Select
                value={accommodationType}
                onValueChange={(v) => setAccommodationType(v as RoommateAccommodationType)}
              >
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={RoommateAccommodationType.PRIVATE_ROOM}>
                    {t("roommates.form.accPrivateRoom", "Private Bedroom")}
                  </SelectItem>
                  <SelectItem value={RoommateAccommodationType.SHARED_BEDROOM}>
                    {t("roommates.form.accSharedRoom", "Shared Bedroom")}
                  </SelectItem>
                  <SelectItem value={RoommateAccommodationType.ENTIRE_APARTMENT}>
                    {t("roommates.form.accEntireApartment", "Entire Apartment")}
                  </SelectItem>
                  <SelectItem value={RoommateAccommodationType.SERVICE_QUARTER}>
                    {t("roommates.form.accServiceQuarter", "Service Quarter")}
                  </SelectItem>
                  <SelectItem value={RoommateAccommodationType.STUDIO_FLAT}>
                    {t("roommates.form.accStudio", "Studio Flat")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">{t("roommates.form.titleLabel", "Listing Title")}</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("roommates.form.titlePlaceholder", "e.g. Spacious private master room in Bole near Medhanialem for working lady")}
              required
              className="text-xs sm:text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">{t("roommates.form.descLabel", "Description & Expectations")}</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("roommates.form.descPlaceholder", "Describe the space, your daily routine, who would make a great fit, and any rules...")}
              rows={4}
              required
              className="text-xs sm:text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* 2. Financial Breakdown (ETB) */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-primary" />
            {t("roommates.form.financialTitle", "2. Transparent Rent & Cost Sharing (ETB)")}
          </CardTitle>
          <CardDescription className="text-xs">
            {t("roommates.form.financialDesc", "Specify the total apartment rent and the monthly contribution for this spot.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">{t("roommates.form.totalRentLabel", "Total Property Monthly Rent (ETB)")}</Label>
              <Input
                type="number"
                min={1000}
                value={totalMonthlyRent}
                onChange={(e) => setTotalMonthlyRent(Number(e.target.value))}
                required
                className="text-xs sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                {listingType === RoommateListingType.OFFERING_SHARED_ROOM
                  ? t("roommates.form.askingShareLabel", "Asking Monthly Share (ETB)")
                  : t("roommates.form.targetBudgetLabel", "Target Monthly Budget (ETB)")}
              </Label>
              <Input
                type="number"
                min={500}
                value={monthlyContribution}
                onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                required
                className="text-xs sm:text-sm"
              />
              <span className="text-[11px] text-muted-foreground">
                {t("roommates.form.cannotExceed", "Cannot exceed total rent ({{amount}} ETB)", { amount: totalMonthlyRent.toLocaleString() })}
              </span>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">{t("roommates.form.depositLabel", "Security Deposit (One-time ETB)")}</Label>
              <Input
                type="number"
                min={0}
                value={securityDeposit}
                onChange={(e) => setSecurityDeposit(Number(e.target.value))}
                className="text-xs sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">{t("roommates.form.splitFormulaLabel", "Rent Split Formula")}</Label>
              <Select value={splitRule} onValueChange={setSplitRule}>
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EQUAL">{t("roommates.form.splitEqual", "Equal Split Among Roommates")}</SelectItem>
                  <SelectItem value="BY_ROOM_SIZE">{t("roommates.form.splitRoomSize", "By Room Size (Master vs Regular)")}</SelectItem>
                  <SelectItem value="CUSTOM">{t("roommates.form.splitCustom", "Custom Negotiation")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 bg-muted/40 rounded-xl border border-border/60">
            <div className="flex items-center gap-3">
              <Switch
                checked={utilitiesIncluded}
                onCheckedChange={setUtilitiesIncluded}
                id="utilitiesIncluded"
              />
              <label htmlFor="utilitiesIncluded" className="text-xs font-medium cursor-pointer">
                {t("roommates.form.utilitiesIncludedLabel", "Utilities (Water, Power, Wifi) are included in the monthly share")}
              </label>
            </div>

            {!utilitiesIncluded && (
              <div className="flex items-center gap-2">
                <Label className="text-xs whitespace-nowrap">{t("roommates.form.estBillsLabel", "Est. Monthly Bills:")}</Label>
                <Input
                  type="number"
                  min={0}
                  value={estimatedUtilities}
                  onChange={(e) => setEstimatedUtilities(Number(e.target.value))}
                  className="w-28 text-xs h-8"
                />
                <span className="text-xs text-muted-foreground">ETB</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 3. Location & Availability */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            {t("roommates.form.locationTitle", "3. Location, Availability & Occupancy")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">{t("roommates.filters.city", "City")}</Label>
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ETHIOPIAN_CITIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">{t("roommates.filters.subcity", "Subcity / Zone")}</Label>
              <Select value={subcity} onValueChange={setSubcity}>
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ADDIS_SUBCITIES.map((sc) => (
                    <SelectItem key={sc} value={sc}>{sc}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">{t("roommates.form.landmarkLabel", "Specific Landmark / Area")}</Label>
              <Input
                value={specificArea}
                onChange={(e) => setSpecificArea(e.target.value)}
                placeholder={t("roommates.form.landmarkPlaceholder", "e.g. Near Edna Mall or Summit Condominium")}
                className="text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">{t("roommates.form.moveInDateLabel", "Available Move-in Date")}</Label>
              <Input
                type="date"
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
                required
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">{t("roommates.form.currentOccupantsLabel", "Current Occupants")}</Label>
              <Input
                type="number"
                min={0}
                max={10}
                value={occupantsCurrent}
                onChange={(e) => setOccupantsCurrent(Number(e.target.value))}
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">{t("roommates.form.totalCapacityLabel", "Total Apartment Capacity")}</Label>
              <Input
                type="number"
                min={1}
                max={12}
                value={occupantsTotal}
                onChange={(e) => setOccupantsTotal(Number(e.target.value))}
                className="text-xs"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 4. Amenities & Lifestyle Rules */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            {t("roommates.form.amenitiesTitle", "4. Amenities & Lifestyle Preferences")}
          </CardTitle>
          <CardDescription className="text-xs">
            {t("roommates.form.amenitiesDesc", "These preferences power our transparent roommate matching engine.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-3">
              {t("roommates.form.includedAmenities", "Included Amenities")}
            </Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-lg border border-border bg-card hover:bg-muted/30">
                <Switch checked={isFurnished} onCheckedChange={setIsFurnished} />
                <span>{t("roommates.form.furnished", "Furnished")}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-lg border border-border bg-card hover:bg-muted/30">
                <Switch checked={hasPrivateBathroom} onCheckedChange={setHasPrivateBathroom} />
                <span>{t("roommates.form.privateBath", "Private Bathroom")}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-lg border border-border bg-card hover:bg-muted/30">
                <Switch checked={hasWifi} onCheckedChange={setHasWifi} />
                <span>{t("roommates.form.fastWifi", "Fast Wifi")}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-lg border border-border bg-card hover:bg-muted/30">
                <Switch checked={hasKitchenAccess} onCheckedChange={setHasKitchenAccess} />
                <span>{t("roommates.form.kitchenAccess", "Kitchen Access")}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-lg border border-border bg-card hover:bg-muted/30">
                <Switch checked={hasWaterReserve} onCheckedChange={setHasWaterReserve} />
                <span>{t("roommates.form.waterTank", "Water Tank / Roto")}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-lg border border-border bg-card hover:bg-muted/30">
                <Switch checked={hasBackupGenerator} onCheckedChange={setHasBackupGenerator} />
                <span>{t("roommates.form.generator", "Generator")}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-lg border border-border bg-card hover:bg-muted/30">
                <Switch checked={hasLaundry} onCheckedChange={setHasLaundry} />
                <span>{t("roommates.form.washingMachine", "Washing Machine")}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-lg border border-border bg-card hover:bg-muted/30">
                <Switch checked={hasParking} onCheckedChange={setHasParking} />
                <span>{t("roommates.form.parkingSpace", "Parking Space")}</span>
              </label>
            </div>
          </div>

          <div className="pt-3 border-t border-border/60">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-3">
              {t("roommates.form.habitsTitle", "Roommate Preferences & Habits")}
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">{t("roommates.form.preferredGender", "Preferred Gender")}</Label>
                <Select value={preferredGender} onValueChange={setPreferredGender}>
                  <SelectTrigger className="text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Any">{t("roommates.form.anyGender", "Any Gender")}</SelectItem>
                    <SelectItem value="Female">{t("roommates.form.femaleOnly", "Female Only")}</SelectItem>
                    <SelectItem value="Male">{t("roommates.form.maleOnly", "Male Only")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">{t("roommates.form.cleanliness", "Cleanliness Standard")}</Label>
                <Select value={cleanlinessLevel} onValueChange={setCleanlinessLevel}>
                  <SelectTrigger className="text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VERY_CLEAN">{t("roommates.form.veryClean", "Very Clean / Structured")}</SelectItem>
                    <SelectItem value="MODERATE">{t("roommates.form.cleanModerate", "Moderate / Normal")}</SelectItem>
                    <SelectItem value="RELAXED">{t("roommates.form.cleanRelaxed", "Relaxed / Casual")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">{t("roommates.form.sleepHabits", "Sleep Habits")}</Label>
                <Select value={sleepSchedule} onValueChange={setSleepSchedule}>
                  <SelectTrigger className="text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EARLY_BIRD">{t("roommates.form.earlyBird", "Early Bird (sleeps early)")}</SelectItem>
                    <SelectItem value="NIGHT_OWL">{t("roommates.form.nightOwl", "Night Owl (sleeps late)")}</SelectItem>
                    <SelectItem value="FLEXIBLE">{t("roommates.form.flexible", "Flexible")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-4 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <Switch checked={smokingAllowed} onCheckedChange={setSmokingAllowed} />
                <span>{t("roommates.form.smokingAllowed", "Smoking Allowed")}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <Switch checked={petsAllowed} onCheckedChange={setPetsAllowed} />
                <span>{t("roommates.form.petsAllowed", "Pets Allowed")}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <Switch checked={isNegotiable} onCheckedChange={setIsNegotiable} />
                <span>{t("roommates.form.priceNegotiable", "Price Negotiable")}</span>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 5. Photos & Video Tour */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-primary" />
            {t("roommates.form.photosTitle", "5. Listing Photos & Video")}
          </CardTitle>
          <CardDescription className="text-xs">
            {t("roommates.form.photosDesc", "Add high-quality photos of the bedroom, living room, and kitchen. Uploads go directly to Cloudflare R2 storage.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Label
              htmlFor="roommate-images"
              className="flex items-center gap-2 px-4 py-2 border border-dashed border-primary/50 text-primary rounded-lg cursor-pointer hover:bg-primary/5 transition-colors text-xs font-semibold"
            >
              <Upload className="w-4 h-4" />
              Upload Photos
            </Label>
            <Input
              id="roommate-images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={isUploadingMedia}
              className="hidden"
              onChange={handleFileUpload}
            />

            <Label
              htmlFor="roommate-video"
              className="flex items-center gap-2 px-4 py-2 border border-dashed border-border rounded-lg cursor-pointer hover:bg-muted transition-colors text-xs font-medium"
            >
              <Video className="w-4 h-4 text-primary" />
              {videoUrl ? "Change Video Tour" : "Upload Video Tour"}
            </Label>
            <Input
              id="roommate-video"
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              disabled={isUploadingMedia}
              className="hidden"
              onChange={handleVideoUpload}
            />
          </div>

          <div className="text-xs text-muted-foreground flex flex-col gap-1">
            <span>• Photos: strictly under 5MB each (JPEG, PNG, WebP)</span>
            <span>• Video: maximum 200MB (MP4, WebM, MOV)</span>
            {mediaUploadStatus && (
              <span className="font-semibold text-primary animate-pulse">{mediaUploadStatus}</span>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Input
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder={t("roommates.form.photoPlaceholder", "Or paste photo URL (https://...)")}
              className="text-xs"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddImage}
              className="text-xs"
            >
              {t("roommates.form.addPhoto", "Add URL")}
            </Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {images.map((img, idx) => (
              <div key={idx} className="relative aspect-video rounded-xl overflow-hidden group border border-border">
                <img src={img} alt="listing" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="absolute top-1 right-1 p-1 bg-black/70 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {videoUrl && (
            <div className="pt-3 border-t border-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold flex items-center gap-1.5 text-primary">
                  <Video className="w-4 h-4" /> Video Tour Uploaded
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setVideoUrl("")}
                  className="text-xs text-destructive hover:text-destructive h-7 px-2"
                >
                  Remove Video
                </Button>
              </div>
              <div className="max-w-md rounded-xl overflow-hidden border border-border bg-black">
                <video src={videoUrl} controls className="w-full max-h-56" />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="flex justify-end gap-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate(-1)}
          disabled={isSubmitting}
        >
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="font-bold px-8 shadow-md"
        >
          {isSubmitting
            ? t("roommates.form.publishing", "Publishing...")
            : isEdit
            ? t("roommates.form.saveBtn", "Save Changes")
            : t("roommates.form.publishBtn", "Publish Roommate Listing")}
        </Button>
      </div>
    </form>
  );
};

export default RoommateListingForm;
