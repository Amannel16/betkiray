import React, { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  MapPin,
  Calendar,
  Users,
  ShieldCheck,
  Heart,
  Share2,
  DollarSign,
  Building2,
  Wifi,
  Bath,
  Utensils,
  Sparkles,
  AlertTriangle,
  MessageSquare,
  Send,
  Flag,
  ArrowLeft,
  CheckCircle2,
  Info,
  Phone,
  Mail,
  Video,
  Lock,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { roommatesApi } from "@/features/roommates/services/roommatesApi";
import { RentSharingCalculator } from "@/features/roommates/components/RentSharingCalculator";
import { CompatibilityIndicator } from "@/features/roommates/components/CompatibilityIndicator";
import { SafetyGuidanceBanner } from "@/features/roommates/components/SafetyGuidanceBanner";
import { RoommateListingType, CompatibilityScore } from "@/features/roommates/types";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

const RoommateDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("MISLEADING");
  const [reportDetails, setReportDetails] = useState("");

  // Application form
  const [introMessage, setIntroMessage] = useState("");
  const [proposedBudget, setProposedBudget] = useState<number>(0);
  const [proposedMoveIn, setProposedMoveIn] = useState<string>("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [isSubmittingApp, setIsSubmittingApp] = useState(false);

  // Listing query
  const { data: listing, isLoading, isError } = useQuery({
    queryKey: ["roommate-listing", id],
    queryFn: () => roommatesApi.getListingById(id!),
    enabled: !!id,
  });

  // Calculate default compatibility score for user
  const { data: compatibility } = useQuery<CompatibilityScore>({
    queryKey: ["roommate-compat", id, user?.id],
    queryFn: () =>
      roommatesApi.calculateCompatibility(id!, {
        budget: listing?.monthlyContribution || 5000,
        city: listing?.city || "Addis Ababa",
        gender: "Any",
        smoking: false,
        pets: false,
      }),
    enabled: !!id && !!listing,
  });

  // Initial form values once listing loads
  React.useEffect(() => {
    if (listing) {
      setProposedBudget(listing.monthlyContribution);
      setProposedMoveIn(
        new Date(listing.availableFrom).toISOString().split("T")[0]
      );
    }
  }, [listing]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-12 max-w-5xl">
          <div className="h-96 rounded-3xl bg-muted/50 animate-pulse" />
        </main>
        <Footer />
      </div>
    );
  }

  if (isError || !listing) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-16 text-center max-w-md">
          <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-3" />
          <h2 className="text-xl font-bold">{t("roommates.detail.notFound", "Listing Not Found")}</h2>
          <p className="text-xs text-muted-foreground mt-1">
            {t("roommates.detail.notFoundDesc", "This roommate listing may have been closed or removed.")}
          </p>
          <Link to="/roommates/browse" className="inline-block mt-4">
            <Button size="sm">{t("roommates.detail.backToBrowse", "Back to Browse")}</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const isOffering = listing.listingType === RoommateListingType.OFFERING_SHARED_ROOM;
  const isHost = user?.id === listing.userId;
  const spotsLeft = Math.max(0, listing.occupantsTotal - listing.occupantsCurrent);

  const images =
    listing.images && listing.images.length > 0
      ? listing.images
      : [
          "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80",
        ];

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please log in to apply");
      navigate("/auth");
      return;
    }
    if (!introMessage.trim() || introMessage.length < 10) {
      toast.error("Please write a personalized intro message (at least 10 characters)");
      return;
    }
    if (proposedBudget <= 0) {
      toast.error("Please enter a valid monthly budget");
      return;
    }

    try {
      setIsSubmittingApp(true);
      await roommatesApi.applyToListing(listing.id, {
        introductionMessage: introMessage,
        proposedMonthlyBudget: Number(proposedBudget),
        proposedMoveInDate: new Date(proposedMoveIn).toISOString(),
        contactPhone: contactPhone || undefined,
        contactEmail: contactEmail || undefined,
      });
      toast.success("Application submitted successfully! The host has been notified.");
      setIsApplyOpen(false);
      queryClient.invalidateQueries({ queryKey: ["roommate-listing", id] });
    } catch (err: any) {
      toast.error(err.message || "Failed to submit application");
    } finally {
      setIsSubmittingApp(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await roommatesApi.reportListing(listing.id, {
        reason: reportReason,
        details: reportDetails,
      });
      toast.info("Thank you. Report received for administrative review.");
      setIsReportOpen(false);
    } catch {
      toast.error("Failed to submit report");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 pb-20 md:pb-8">
        <div className="container mx-auto px-4 sm:px-6 py-6 max-w-6xl space-y-6">
          {/* Back button and actions */}
          <div className="flex items-center justify-between">
            <Link
              to="/roommates/browse"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t("roommates.detail.backToRoommates", "Back to Roommates")}</span>
            </Link>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsReportOpen(true)}
                className="text-xs h-8 text-muted-foreground gap-1"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{t("roommates.detail.report", "Report")}</span>
              </Button>
            </div>
          </div>

          {/* Image Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-[16/9] md:aspect-[21/9] rounded-3xl overflow-hidden bg-muted border border-border shadow-sm">
              <img
                src={images[activeImageIndex]}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 flex gap-2">
                <Badge
                  className={`text-xs font-bold ${
                    isOffering ? "bg-primary text-primary-foreground" : "bg-emerald-600 text-white"
                  }`}
                >
                  {isOffering ? t("roommates.badge.offering", "Offering Shared Room") : t("roommates.badge.seeking", "Seeking Room to Share")}
                </Badge>
                <Badge variant="secondary" className="backdrop-blur-md bg-background/80 text-xs">
                  {listing.accommodationType.replace(/_/g, " ")}
                </Badge>
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-20 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      activeImageIndex === idx ? "border-primary ring-2 ring-primary/20" : "border-border opacity-70"
                    }`}
                  >
                    <img src={img} alt="thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Layout: Main Column + Sticky Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Left 2 Cols: Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header Info */}
              <div className="space-y-2 border-b border-border/60 pb-5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <span>
                    {listing.specificArea ? `${listing.specificArea}, ` : ""}
                    {listing.subcity ? `${listing.subcity}, ` : ""}
                    {listing.city}
                  </span>
                  <span>•</span>
                  <span>Posted {new Date(listing.createdAt).toLocaleDateString()}</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground leading-tight">
                  {listing.title}
                </h1>

                {/* Key Tags */}
                <div className="flex flex-wrap gap-2 pt-1 text-xs">
                  <Badge variant="outline" className="gap-1">
                    <Calendar className="w-3.5 h-3.5 text-primary" />
                    Available: {new Date(listing.availableFrom).toLocaleDateString()}
                  </Badge>
                  <Badge variant="outline" className="gap-1">
                    <Users className="w-3.5 h-3.5 text-primary" />
                    Capacity: {listing.occupantsCurrent}/{listing.occupantsTotal} ({spotsLeft} open)
                  </Badge>
                  {listing.leaseDurationMonths && (
                    <Badge variant="outline">
                      {listing.leaseDurationMonths} months lease
                    </Badge>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h3 className="font-bold text-base text-foreground">{t("roommates.detail.aboutAccommodation", "About the Space & Roommate")}</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                  {listing.description}
                </p>
              </div>

              {/* Video Tour */}
              {listing.videoUrl && (
                <div className="space-y-2 pt-3 border-t border-border/60">
                  <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                    <Video className="w-5 h-5 text-primary" /> Video Tour
                  </h3>
                  <div className="rounded-2xl overflow-hidden border border-border bg-black max-w-2xl">
                    <video src={listing.videoUrl} controls className="w-full max-h-96" />
                  </div>
                </div>
              )}

              {/* Amenities */}
              <div className="space-y-3 pt-3 border-t border-border/60">
                <h3 className="font-bold text-base text-foreground">{t("roommates.detail.amenitiesTitle", "Amenities & Features")}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${listing.hasPrivateBathroom ? "bg-card border-border text-foreground" : "bg-muted/30 border-dashed text-muted-foreground"}`}>
                    <Bath className="w-4 h-4 text-primary" />
                    <span>{t("roommates.amenities.privateBathroom", "Private Bathroom")}</span>
                  </div>
                  <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${listing.hasWifi ? "bg-card border-border text-foreground" : "bg-muted/30 border-dashed text-muted-foreground"}`}>
                    <Wifi className="w-4 h-4 text-primary" />
                    <span>{t("roommates.amenities.wifi", "High-Speed Wifi")}</span>
                  </div>
                  <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${listing.isFurnished ? "bg-card border-border text-foreground" : "bg-muted/30 border-dashed text-muted-foreground"}`}>
                    <Building2 className="w-4 h-4 text-primary" />
                    <span>{t("roommates.amenities.furnished", "Furnished Bedroom")}</span>
                  </div>
                  <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${listing.hasKitchenAccess ? "bg-card border-border text-foreground" : "bg-muted/30 border-dashed text-muted-foreground"}`}>
                    <Utensils className="w-4 h-4 text-primary" />
                    <span>{t("roommates.amenities.kitchenAccess", "Kitchen Access")}</span>
                  </div>
                  <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${listing.hasWaterReserve ? "bg-card border-border text-foreground" : "bg-muted/30 border-dashed text-muted-foreground"}`}>
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    <span>{t("roommates.amenities.waterReserve", "Water Tank / Roto")}</span>
                  </div>
                  <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${listing.hasBackupGenerator ? "bg-card border-border text-foreground" : "bg-muted/30 border-dashed text-muted-foreground"}`}>
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    <span>{t("roommates.amenities.backupGenerator", "Generator Backup")}</span>
                  </div>
                </div>
              </div>

              {/* Preferences & Lifestyle */}
              {listing.preferences && (
                <div className="space-y-3 pt-3 border-t border-border/60">
                  <h3 className="font-bold text-base text-foreground">{t("roommates.detail.preferencesTitle", "Roommate Preferences & House Habits")}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-card rounded-xl border border-border space-y-1">
                      <span className="text-muted-foreground block">{t("roommates.habits.gender", "Preferred Gender")}</span>
                      <span className="font-bold text-foreground">
                        {listing.preferences.preferredGender || t("roommates.habits.anyMixed", "Any / Mixed")}
                      </span>
                    </div>
                    <div className="p-3 bg-card rounded-xl border border-border space-y-1">
                      <span className="text-muted-foreground block">{t("roommates.habits.cleanliness", "Cleanliness Routine")}</span>
                      <span className="font-bold text-foreground">
                        {listing.preferences.cleanlinessLevel?.replace(/_/g, " ") || t("roommates.habits.moderate", "Moderate")}
                      </span>
                    </div>
                    <div className="p-3 bg-card rounded-xl border border-border space-y-1">
                      <span className="text-muted-foreground block">{t("roommates.habits.sleep", "Sleep Schedule")}</span>
                      <span className="font-bold text-foreground">
                        {listing.preferences.sleepSchedule?.replace(/_/g, " ") || t("roommates.habits.flexible", "Flexible")}
                      </span>
                    </div>
                    <div className="p-3 bg-card rounded-xl border border-border space-y-1">
                      <span className="text-muted-foreground block">{t("roommates.habits.smokingPets", "Smoking / Pets")}</span>
                      <span className="font-bold text-foreground">
                        {listing.preferences.smokingAllowed ? t("roommates.habits.smokingAllowed", "Smoking Allowed") : t("roommates.habits.noSmoking", "No Smoking")} •{" "}
                        {listing.preferences.petsAllowed ? t("roommates.habits.petsWelcome", "Pets Welcome") : t("roommates.habits.noPets", "No Pets")}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Compatibility Breakdown Widget */}
              <CompatibilityIndicator scoreData={compatibility} />

              {/* Interactive Rent Sharing Calculator preloaded */}
              <div className="pt-2">
                <RentSharingCalculator
                  initialTotalRent={listing.totalMonthlyRent}
                  initialOccupants={listing.occupantsTotal || 2}
                  initialUtilities={listing.estimatedUtilities || 1000}
                  initialDeposit={listing.securityDeposit || listing.monthlyContribution}
                  utilitiesIncluded={listing.utilitiesIncluded}
                />
              </div>

              <SafetyGuidanceBanner />
            </div>

            {/* Right Sticky Sidebar: Pricing & Contact Host */}
            <div className="lg:col-span-1 space-y-5 lg:sticky lg:top-24">
              <Card className="border-border shadow-md rounded-2xl overflow-hidden">
                <CardContent className="p-6 space-y-5">
                  {/* Price Banner */}
                  <div className="border-b border-border/60 pb-4">
                    <span className="text-xs text-muted-foreground">
                      {isOffering ? t("roommates.yourShare", "Monthly Share Per Person") : t("roommates.budget", "Target Monthly Budget")}
                    </span>
                    <div className="text-3xl font-extrabold text-foreground mt-0.5">
                      {listing.monthlyContribution.toLocaleString()}{" "}
                      <span className="text-sm font-semibold text-primary">ETB</span>
                      <span className="text-xs font-normal text-muted-foreground"> / {t("roommates.month", "month")}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {listing.utilitiesIncluded ? (
                        <span className="text-emerald-600 font-medium">{t("roommates.calculator.utilitiesIncluded", "✓ Utilities Included")}</span>
                      ) : (
                        <span>
                          + ~{(listing.estimatedUtilities || 0).toLocaleString()} {t("roommates.calculator.estBills", "ETB est. bills")}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Summary Rows */}
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-muted-foreground">{t("roommates.calculator.totalRent", "Total Property Rent")}</span>
                      <span className="font-semibold text-foreground">
                        {listing.totalMonthlyRent.toLocaleString()} ETB
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-muted-foreground">{t("roommates.calculator.deposit", "Security Deposit")}</span>
                      <span className="font-semibold text-foreground">
                        {(listing.securityDeposit || 0).toLocaleString()} ETB
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-muted-foreground">{t("roommates.stats.spots", "Available Spots")}</span>
                      <span className="font-semibold text-foreground">
                        {spotsLeft} of {listing.occupantsTotal}
                      </span>
                    </div>
                  </div>

                  {/* Apply / Connect CTA */}
                  {!isHost ? (
                    <div className="space-y-2 pt-2">
                      <Button
                        size="lg"
                        onClick={() => setIsApplyOpen(true)}
                        disabled={spotsLeft === 0 && isOffering}
                        className="w-full font-bold shadow-md gap-2"
                      >
                        <Send className="w-4 h-4" />
                        {spotsLeft === 0 && isOffering
                          ? t("roommates.detail.listingFull", "Listing Full")
                          : isOffering
                          ? t("roommates.detail.applyNow", "Apply to Share This Room")
                          : t("roommates.detail.connectRoommate", "Connect as Roommate")}
                      </Button>

                      <Link to="/messages" className="block">
                        <Button variant="outline" size="sm" className="w-full text-xs gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5" />
                          Send Quick Message
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="p-3 bg-muted/40 rounded-xl text-center text-xs space-y-2">
                      <span className="text-muted-foreground block font-medium">
                        You are the host of this listing
                      </span>
                      <Link to={`/roommates/my`}>
                        <Button size="sm" variant="outline" className="w-full text-xs">
                          Manage in Roommate Dashboard
                        </Button>
                      </Link>
                    </div>
                  )}

                  {/* Host Card & PII Protection */}
                  <div className="pt-4 border-t border-border/60 space-y-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                      {t("roommates.detail.hostProfile", "Posted By")}
                    </span>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-12 h-12 border border-border">
                        <AvatarImage src={listing.user?.avatarUrl || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary font-bold">
                          {listing.user?.fullName?.charAt(0) || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="leading-tight">
                        <div className="font-bold text-sm text-foreground flex items-center gap-1">
                          <span>{listing.user?.fullName || "Community Member"}</span>
                          {listing.user?.verificationStatus === "VERIFIED" && (
                            <ShieldCheck className="w-4 h-4 text-sky-500" />
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground block">
                          {listing.profileCategory.replace(/_/g, " ").toLowerCase()}
                        </span>
                      </div>
                    </div>

                    {/* Masked Contact Info with PII security */}
                    <div className="p-3 bg-muted/30 rounded-xl border border-border/50 text-xs space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="w-3.5 h-3.5 text-primary" />
                        {listing.user?.phoneNumber ? (
                          <span className="font-medium text-foreground">{listing.user.phoneNumber}</span>
                        ) : (
                          <span className="flex items-center gap-1 italic">
                            <Lock className="w-3 h-3" /> Visible after application
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="w-3.5 h-3.5 text-primary" />
                        {listing.user?.email ? (
                          <span className="font-medium text-foreground">{listing.user.email}</span>
                        ) : (
                          <span className="flex items-center gap-1 italic">
                            <Lock className="w-3 h-3" /> Visible after application
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* Application Dialog Modal */}
      <Dialog open={isApplyOpen} onOpenChange={setIsApplyOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("roommates.detail.applyModalTitle", "Apply to Share Room")}</DialogTitle>
            <DialogDescription className="text-xs">
              Introduce yourself to {listing.user?.fullName || "the host"}. They will review your
              profile and introduction message.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleApplySubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">{t("roommates.detail.applyIntro", "Personal Introduction")} *</Label>
              <Textarea
                value={introMessage}
                onChange={(e) => setIntroMessage(e.target.value)}
                placeholder="Tell them about your occupation, typical daily routine, cleanliness habits, and why you'd be a great roommate..."
                rows={4}
                required
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">{t("roommates.detail.proposedBudget", "Your Monthly Contribution (ETB)")} *</Label>
                <Input
                  type="number"
                  min={500}
                  value={proposedBudget}
                  onChange={(e) => setProposedBudget(Number(e.target.value))}
                  required
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">{t("roommates.detail.proposedMoveIn", "Target Move-in Date")} *</Label>
                <Input
                  type="date"
                  value={proposedMoveIn}
                  onChange={(e) => setProposedMoveIn(e.target.value)}
                  required
                  className="text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">{t("roommates.applications.phoneOptional", "Contact Phone (Optional)")}</Label>
                <Input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+251 9..."
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">{t("roommates.applications.emailOptional", "Contact Email (Optional)")}</Label>
                <Input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="name@email.com"
                  className="text-xs"
                />
              </div>
            </div>

            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsApplyOpen(false)}
              >
                {t("common.cancel", "Cancel")}
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmittingApp}
                className="font-bold"
              >
                {isSubmittingApp ? t("roommates.detail.submitting", "Submitting...") : t("roommates.detail.submitApplication", "Send Application")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Report Modal */}
      <Dialog open={isReportOpen} onOpenChange={setIsReportOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("roommates.report.title", "Report Listing")}</DialogTitle>
            <DialogDescription className="text-xs">
              {t("roommates.report.subtitle", "Help us keep the YegnaBet community safe and scam-free.")}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReportSubmit} className="space-y-3 pt-2">
            <div className="space-y-1">
              <Label className="text-xs font-medium">{t("roommates.report.reason", "Reason")}</Label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full text-xs rounded-lg border border-border bg-background p-2"
              >
                <option value="MISLEADING">{t("roommates.report.reasonMisleading", "Misleading information / Fake listing")}</option>
                <option value="SCAM_ATTEMPT">{t("roommates.report.reasonScam", "Scam / Asking for money upfront")}</option>
                <option value="INAPPROPRIATE_CONTENT">{t("roommates.report.reasonInappropriate", "Inappropriate or offensive content")}</option>
                <option value="OTHER">{t("roommates.report.reasonOther", "Other issue")}</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium">{t("roommates.report.details", "Details (optional)")}</Label>
              <Textarea
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder={t("roommates.report.placeholder", "Explain the issue...")}
                rows={3}
                className="text-xs"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" size="sm" onClick={() => setIsReportOpen(false)}>
                {t("common.cancel", "Cancel")}
              </Button>
              <Button type="submit" size="sm" variant="destructive">
                {t("roommates.report.submit", "Submit Report")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Footer />
      <MobileNav />
    </div>
  );
};

export default RoommateDetailPage;
