import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  Calendar,
  Users,
  ShieldCheck,
  Heart,
  Sparkles,
  Wifi,
  Bath,
  CheckCircle2,
  Share2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RoommateListing, RoommateListingType } from "../types";
import { roommatesApi } from "../services/roommatesApi";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/hooks/useAuth";

interface RoommateListingCardProps {
  listing: RoommateListing;
  onSaveToggle?: (listingId: string, saved: boolean) => void;
  compatibilityScore?: number;
}

export const RoommateListingCard: React.FC<RoommateListingCardProps> = ({
  listing,
  onSaveToggle,
  compatibilityScore,
}) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [isSaved, setIsSaved] = useState(listing.isSaved || false);
  const [isSaving, setIsSaving] = useState(false);

  const isOffering = listing.listingType === RoommateListingType.OFFERING_SHARED_ROOM;
  const spotsLeft = Math.max(0, listing.occupantsTotal - listing.occupantsCurrent);

  const handleSaveClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error(t("auth.loginRequired", "Please log in to save listings"));
      return;
    }

    try {
      setIsSaving(true);
      if (isSaved) {
        await roommatesApi.unsaveListing(listing.id);
        setIsSaved(false);
        onSaveToggle?.(listing.id, false);
        toast.success(t("roommates.savedRemoved", "Listing removed from saved items"));
      } else {
        await roommatesApi.saveListing(listing.id);
        setIsSaved(true);
        onSaveToggle?.(listing.id, true);
        toast.success(t("roommates.savedAdded", "Listing saved to favorites!"));
      }
    } catch {
      toast.error(t("common.errorOccurred", "An error occurred"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/roommates/${listing.id}`;
    if (navigator.share) {
      navigator.share({
        title: listing.title,
        text: `Check out this roommate listing on Betkiray: ${listing.title}`,
        url: shareUrl,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast.success(t("common.linkCopied", "Link copied to clipboard!"));
    }
  };

  // Image fallback or primary image
  const coverImage =
    listing.images && listing.images.length > 0
      ? listing.images[0]
      : "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80";

  return (
    <Card className="group overflow-hidden rounded-2xl border-border bg-card hover:shadow-lg transition-all duration-300 flex flex-col h-full hover:border-primary/40">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <img
          src={coverImage} width={640} height={400} decoding="async"
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center">
          <Badge
            className={`font-semibold text-xs shadow-sm ${
              isOffering
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {isOffering
              ? t("roommates.badge.offering", "Offering Room")
              : t("roommates.badge.seeking", "Seeking Roommate")}
          </Badge>

          {spotsLeft > 0 && isOffering && (
            <Badge variant="secondary" className="bg-background/90 text-foreground text-xs backdrop-blur-sm">
              <Users className="w-3 h-3 mr-1 text-primary" />
              {spotsLeft} {spotsLeft === 1 ? t("roommates.spotLeft", "spot left") : t("roommates.spotsLeft", "spots left")}
            </Badge>
          )}
        </div>

        {/* Action buttons */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            onClick={handleShareClick}
            aria-label="Share listing"
            className="p-2 rounded-full bg-background/80 backdrop-blur-md text-foreground hover:bg-background transition-colors shadow-sm"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleSaveClick}
            disabled={isSaving}
            aria-label="Save listing"
            className="p-2 rounded-full bg-background/80 backdrop-blur-md text-foreground hover:bg-background transition-colors shadow-sm"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isSaved ? "fill-rose-500 text-rose-500" : "text-foreground"
              }`}
            />
          </button>
        </div>

        {/* Bottom Banner inside Image: Host Details */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <Avatar className="w-8 h-8 border-2 border-white/80 shadow">
              <AvatarImage src={listing.user?.avatarUrl || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                {listing.user?.fullName?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="leading-tight">
              <span className="text-xs font-bold flex items-center gap-1 text-white drop-shadow">
                {listing.user?.fullName || "User"}
                {listing.user?.verificationStatus === "VERIFIED" && (
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                )}
              </span>
              <span className="text-[10px] text-white/80 block">
                {listing.profileCategory.replace(/_/g, " ").toLowerCase()}
              </span>
            </div>
          </div>

          {compatibilityScore !== undefined && (
            <Badge className="bg-primary/90 text-white font-bold text-xs gap-1 border-0 shadow">
              <Sparkles className="w-3 h-3" />
              {compatibilityScore}%
            </Badge>
          )}
        </div>
      </div>

      {/* Card Body */}
      <CardContent className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Location & Move-in Date */}
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
            <div className="flex items-center gap-1 truncate font-medium">
              <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="truncate">
                {listing.subcity ? `${listing.subcity}, ` : ""}
                {listing.city}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Calendar className="w-3 h-3" />
              <span>
                {new Date(listing.availableFrom).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>

          {/* Title */}
          <Link to={`/roommates/${listing.id}`} className="group-hover:text-primary transition-colors">
            <h3 className="font-semibold text-base line-clamp-1 text-foreground">
              {listing.title}
            </h3>
          </Link>

          {/* Description Snippet */}
          <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
            {listing.description}
          </p>

          {/* Key Amenities & Preferences Pills */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            <Badge variant="outline" className="text-[11px] font-normal py-0">
              {listing.accommodationType.replace(/_/g, " ")}
            </Badge>
            {listing.hasPrivateBathroom && (
              <Badge variant="outline" className="text-[11px] font-normal py-0 flex items-center gap-1 text-emerald-600 border-emerald-500/30">
                <Bath className="w-3 h-3" />
                {t("roommates.form.privateBath", "Private Bath")}
              </Badge>
            )}
            {listing.hasWifi && (
              <Badge variant="outline" className="text-[11px] font-normal py-0 flex items-center gap-1">
                <Wifi className="w-3 h-3" />
                {t("roommates.form.fastWifi", "Wifi")}
              </Badge>
            )}
            {listing.preferences?.preferredGender && (
              <Badge variant="outline" className="text-[11px] font-normal py-0">
                {listing.preferences.preferredGender} {t("roommates.only", "only")}
              </Badge>
            )}
          </div>
        </div>

        {/* Financial Footer */}
        <div className="pt-3 border-t border-border/60 flex items-end justify-between">
          <div>
            <div className="text-[11px] text-muted-foreground">
              {isOffering ? t("roommates.yourShare", "Your monthly share") : t("roommates.budget", "Monthly budget")}
            </div>
            <div className="text-lg font-extrabold text-foreground leading-tight">
              {listing.monthlyContribution.toLocaleString()}{" "}
              <span className="text-xs font-semibold text-primary">ETB</span>
              <span className="text-xs font-normal text-muted-foreground"> / {t("roommates.monthShort", "mo")}</span>
            </div>
            <div className="text-[10px] text-muted-foreground mt-0.5">
              {listing.utilitiesIncluded ? (
                <span className="text-emerald-600 font-medium">✓ {t("roommates.form.utilitiesIncludedLabel", "Utilities Included")}</span>
              ) : (
                <span>
                  + ~{(listing.estimatedUtilities || 0).toLocaleString()} ETB {t("roommates.bills", "bills")}
                </span>
              )}
            </div>
          </div>

          <Link to={`/roommates/${listing.id}`}>
            <Button size="sm" className="font-semibold text-xs shadow-sm">
              {t("roommates.viewDetails", "View Room")}
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

