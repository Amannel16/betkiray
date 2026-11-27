import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Room } from "@/types/room";
import { MapPin, Maximize, BedDouble, Bath, Heart, Wifi, Car, Wind, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useFavorites } from "@/hooks/useFavorites";

interface RoomCardProps {
  room: Room & { isFeatured?: boolean };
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

  return (
    <Link
      to={`/rooms/${room.id}`}
      className="group block room-card bg-card rounded-xl overflow-hidden border border-border card-shadow"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={room.images[0]?.url}
          alt={room.title}
          className={cn(
            "w-full h-full object-cover gallery-image",
            !imageLoaded && "opacity-0"
          )}
          onLoad={() => setImageLoaded(true)}
        />
        
        {/* Availability Badge */}
        <Badge
          variant={room.isAvailable ? "default" : "secondary"}
          className={cn(
            "absolute top-3 left-3",
            room.isAvailable 
              ? "bg-success text-success-foreground" 
              : "bg-muted text-muted-foreground"
          )}
        >
          {room.isAvailable ? t("room.available") : t("room.rented")}
        </Badge>

        {/* Featured Badge */}
        {room.isFeatured && (
          <Badge className="absolute top-12 left-3 bg-primary text-primary-foreground gap-1">
            <Sparkles className="w-3 h-3" />
            {t("room.featured")}
          </Badge>
        )}

        {/* Like Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(room.id);
          }}
          className={cn(
            "absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all",
            isLiked 
              ? "bg-primary text-primary-foreground" 
              : "bg-card/80 backdrop-blur-sm text-foreground hover:bg-card"
          )}
          aria-label={isLiked ? "Remove from favorites" : "Add to favorites"}
        >
          <Heart className={cn("w-4 h-4", isLiked && "fill-current")} />
        </button>

        {/* Price Badge */}
        <div className="absolute bottom-3 right-3 bg-card/90 backdrop-blur-sm px-3 py-1.5 rounded-lg">
          <span className="font-bold text-foreground">{room.price.toLocaleString()} {t("common.currency")}</span>
          <span className="text-muted-foreground text-sm">{t("room.perMonth")}</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Title */}
        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
          {room.title}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
          <MapPin className="w-4 h-4" />
          <span>{room.location.area}, {room.location.city}</span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Maximize className="w-4 h-4" />
            <span>{room.size} m²</span>
          </div>
          <div className="flex items-center gap-1.5">
            <BedDouble className="w-4 h-4" />
            <span>{room.rooms} {room.rooms === 1 ? t("room.room") : t("room.rooms")}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="w-4 h-4" />
            <span>{room.bathrooms} {room.bathrooms === 1 ? t("room.bath") : t("room.baths")}</span>
          </div>
        </div>

        {/* Facilities Preview */}
        <div className="flex items-center gap-2 pt-2 border-t border-border">
          {room.facilities.slice(0, 3).map((facility) => {
            const Icon = facilityIcons[facility];
            return Icon ? (
              <div
                key={facility}
                className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center"
                title={facility}
              >
                <Icon className="w-4 h-4 text-muted-foreground" />
              </div>
            ) : null;
          })}
          {room.facilities.length > 3 && (
            <span className="text-xs text-muted-foreground">
              +{room.facilities.length - 3} {t("room.more")}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default RoomCard;
