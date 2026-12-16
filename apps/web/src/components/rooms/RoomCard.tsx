import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Room } from "@/types/room";
import {
  MapPin,
  Maximize2,
  BedDouble,
  Bath,
  Heart,
  Wifi,
  Car,
  Wind,
  Sparkles,
  ShieldCheck,
  Camera,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useFavorites } from "@/hooks/useFavorites";

interface RoomCardProps {
  room: Room & { isFeatured?: boolean; videoUrl?: string };
}

const facilityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  WiFi: Wifi,
  Parking: Car,
  "Air Conditioning": Wind,
};

const RoomCard = ({ room }: RoomCardProps) => {
  const { t } = useTranslation();
  const { isFavorite, toggleFavorite } = useFavorites();
  const isLiked = isFavorite(room.id);
  const [imageLoaded, setImageLoaded] = useState(false);

  const fallbackImage =
    "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80";
  const displayImage = room.images && room.images.length > 0 ? room.images[0].url : fallbackImage;
  const imageCount = room.images ? room.images.length : 1;

  return (
    <Link
      to={`/rooms/${room.id}`}
      className="group block bg-card rounded-2xl overflow-hidden border border-border/80 hover:border-primary/50 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl relative flex flex-col h-full"
    >
      {/* Visual Image Container */}
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <img
          src={displayImage} width={640} height={400} loading="lazy" decoding="async"
          alt={room.title}
          className={cn(
            "w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105",
            !imageLoaded && "opacity-0"
          )}
          onLoad={() => setImageLoaded(true)}
        />

        {/* Subtle dark gradient overlay on bottom for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

        {/* Top Badges Row */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {/* Status Badge */}
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase shadow-xs backdrop-blur-md",
                room.isAvailable
                  ? "bg-emerald-600/90 text-white"
                  : "bg-neutral-800/80 text-white"
              )}
            >
              {room.isAvailable ? t("room.available", "Available") : t("room.rented", "Rented")}
            </span>

            {/* Featured / Boosted Pill */}
            {room.isFeatured && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-brand-orange text-brand-ink shadow-xs backdrop-blur-md">
                <Sparkles className="w-3 h-3" />
                <span>Featured</span>
              </span>
            )}
          </div>

          {/* Verified Landlord Pill */}
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/95 text-neutral-900 shadow-xs backdrop-blur-md">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            <span>Verified Landlord</span>
          </div>
        </div>

        {/* Photo Count Indicator (Airbnb style) */}
        {imageCount > 1 && (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-black/60 text-white backdrop-blur-sm">
            <Camera className="w-3 h-3" />
            <span>{imageCount}</span>
          </div>
        )}

        {/* Heart Favorite Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(room.id);
          }}
          className={cn(
            "absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 z-10 shadow-sm",
            isLiked
              ? "bg-rose-500 text-white scale-105"
              : "bg-black/30 hover:bg-black/50 text-white backdrop-blur-md hover:scale-110"
          )}
          aria-label={isLiked ? "Remove from favorites" : "Add to favorites"}
        >
          <Heart className={cn("w-4 h-4 transition-transform", isLiked && "fill-current scale-110")} />
        </button>
      </div>

      {/* Card Content */}
      <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
        <div className="space-y-1.5">
          {/* Location Line */}
          <div className="flex items-center gap-1 text-xs font-semibold text-primary uppercase tracking-wide">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {room.location.area}, {room.location.city}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-bold text-base text-foreground group-hover:text-primary transition-colors line-clamp-1">
            {room.title}
          </h3>

          {/* Specs Bar (Airbnb / Zillow style specs: Area, Bedrooms, Bathrooms) */}
          <div className="flex items-center gap-3 pt-1 text-xs text-muted-foreground font-medium">
            <div className="flex items-center gap-1">
              <Maximize2 className="w-3.5 h-3.5 text-muted-foreground/80" />
              <span>{room.size} m²</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <BedDouble className="w-3.5 h-3.5 text-muted-foreground/80" />
              <span>{room.rooms} {room.rooms === 1 ? "Bed" : "Beds"}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <Bath className="w-3.5 h-3.5 text-muted-foreground/80" />
              <span>{room.bathrooms} {room.bathrooms === 1 ? "Bath" : "Baths"}</span>
            </div>
          </div>
        </div>

        {/* Pricing & Amenities Divider */}
        <div className="pt-3 border-t border-border/70 flex items-baseline justify-between gap-2">
          {/* Large Bold Price */}
          <div className="leading-tight">
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-extrabold text-foreground tracking-tight">
                {room.price.toLocaleString()}
              </span>
              <span className="text-xs font-bold text-primary">ETB</span>
              <span className="text-xs text-muted-foreground font-normal">/ month</span>
            </div>
          </div>

          {/* Quick Facility Icons */}
          <div className="flex items-center gap-1.5 shrink-0">
            {room.facilities.slice(0, 2).map((facility) => {
              const Icon = facilityIcons[facility];
              return Icon ? (
                <div
                  key={facility}
                  className="w-6 h-6 rounded-md bg-muted/80 flex items-center justify-center text-muted-foreground"
                  title={facility}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
              ) : null;
            })}
            {room.facilities.length > 2 && (
              <span className="text-[10px] text-muted-foreground font-semibold bg-muted px-1.5 py-0.5 rounded">
                +{room.facilities.length - 2}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default RoomCard;
