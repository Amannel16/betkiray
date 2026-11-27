import React, { useState } from "react";
import { Search, SlidersHorizontal, RotateCcw, Check, MapPin, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  RoommateSearchFiltersQuery,
  RoommateListingType,
  RoommateAccommodationType,
} from "../types";
import { useTranslation } from "react-i18next";

interface RoommateSearchFiltersProps {
  filters: RoommateSearchFiltersQuery;
  onFilterChange: (filters: RoommateSearchFiltersQuery) => void;
  onReset: () => void;
  className?: string;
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

export const RoommateSearchFilters: React.FC<RoommateSearchFiltersProps> = ({
  filters,
  onFilterChange,
  onReset,
  className = "",
}) => {
  const { t } = useTranslation();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleListingTypeChange = (type?: RoommateListingType) => {
    onFilterChange({ ...filters, listingType: type, page: 1 });
  };

  const handleCityChange = (city: string) => {
    onFilterChange({ ...filters, city: city === "all" ? undefined : city, page: 1 });
  };

  const handleSubcityChange = (subcity: string) => {
    onFilterChange({ ...filters, subcity: subcity === "all" ? undefined : subcity, page: 1 });
  };

  const handleAccommodationTypeChange = (type: string) => {
    onFilterChange({
      ...filters,
      accommodationType: type === "all" ? undefined : (type as RoommateAccommodationType),
      page: 1,
    });
  };

  const handleSortChange = (sortBy: any) => {
    onFilterChange({ ...filters, sortBy, page: 1 });
  };

  return (
    <div className={`bg-card border border-border rounded-2xl p-4 sm:p-5 shadow-sm space-y-4 ${className}`}>
      {/* Category Pills (Offering vs Seeking) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={!filters.listingType ? "default" : "outline"}
            onClick={() => handleListingTypeChange(undefined)}
            className="rounded-full text-xs font-semibold"
          >
            {t("roommates.filters.allListings", "All Listings")}
          </Button>

          <Button
            size="sm"
            variant={filters.listingType === RoommateListingType.OFFERING_SHARED_ROOM ? "default" : "outline"}
            onClick={() => handleListingTypeChange(RoommateListingType.OFFERING_SHARED_ROOM)}
            className="rounded-full text-xs font-semibold"
          >
            🏠 {t("roommates.filters.findRoommate", "Find a Roommate (Has Room)")}
          </Button>

          <Button
            size="sm"
            variant={filters.listingType === RoommateListingType.SEEKING_ROOMMATE ? "default" : "outline"}
            onClick={() => handleListingTypeChange(RoommateListingType.SEEKING_ROOMMATE)}
            className="rounded-full text-xs font-semibold"
          >
            🔍 {t("roommates.filters.findRoomToShare", "Find a Room to Share (Needs Room)")}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-xs text-muted-foreground gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{showAdvanced ? t("roommates.filters.hideFilters", "Fewer Filters") : t("roommates.filters.moreFilters", "More Filters")}</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-xs text-muted-foreground hover:text-foreground gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t("common.reset", "Reset")}</span>
          </Button>
        </div>
      </div>

      {/* Primary Row: City, Subcity, Max Budget, Sort By */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* City */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            {t("roommates.filters.city", "City")}
          </Label>
          <Select value={filters.city || "all"} onValueChange={handleCityChange}>
            <SelectTrigger className="text-xs h-9">
              <SelectValue placeholder={t("roommates.filters.allCities", "All Cities")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("roommates.filters.allCities", "All Cities (Ethiopia)")}</SelectItem>
              {ETHIOPIAN_CITIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Subcity */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">
            {t("roommates.filters.subcity", "Subcity / Zone")}
          </Label>
          <Select value={filters.subcity || "all"} onValueChange={handleSubcityChange}>
            <SelectTrigger className="text-xs h-9">
              <SelectValue placeholder={t("roommates.filters.allSubcities", "All Subcities")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("roommates.filters.allSubcities", "All Subcities")}</SelectItem>
              {ADDIS_SUBCITIES.map((sc) => (
                <SelectItem key={sc} value={sc}>{sc}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Max Budget */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground flex justify-between">
            <span>{t("roommates.filters.maxBudget", "Max Monthly Share")}</span>
            <span className="font-semibold text-foreground">
              {filters.maxPrice ? `${filters.maxPrice.toLocaleString()} ETB` : t("roommates.filters.anyPrice", "Any Price")}
            </span>
          </Label>
          <div className="pt-2">
            <Slider
              value={[filters.maxPrice || 25000]}
              min={2000}
              max={30000}
              step={1000}
              onValueChange={(val) => onFilterChange({ ...filters, maxPrice: val[0], page: 1 })}
            />
          </div>
        </div>

        {/* Sort By */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">
            {t("roommates.filters.sortBy", "Sort Order")}
          </Label>
          <Select value={filters.sortBy || "newest"} onValueChange={handleSortChange}>
            <SelectTrigger className="text-xs h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">{t("roommates.sort.newest", "Newest First")}</SelectItem>
              <SelectItem value="price_asc">{t("roommates.sort.priceAsc", "Price: Low to High")}</SelectItem>
              <SelectItem value="price_desc">{t("roommates.sort.priceDesc", "Price: High to Low")}</SelectItem>
              <SelectItem value="available_from">{t("roommates.sort.availableSoon", "Available Soonest")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Advanced Collapsible Filters */}
      {showAdvanced && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-border/50 text-xs">
          {/* Accommodation Type */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">
              {t("roommates.filters.accommodationType", "Accommodation Type")}
            </Label>
            <Select
              value={filters.accommodationType || "all"}
              onValueChange={handleAccommodationTypeChange}
            >
              <SelectTrigger className="text-xs h-9">
                <SelectValue placeholder={t("roommates.filters.allTypes", "All types")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("roommates.filters.anyType", "Any Type")}</SelectItem>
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

          {/* Gender Preference */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">
              {t("roommates.filters.gender", "Gender Preference")}
            </Label>
            <Select
              value={filters.gender || "any"}
              onValueChange={(val) => onFilterChange({ ...filters, gender: val === "any" ? undefined : val, page: 1 })}
            >
              <SelectTrigger className="text-xs h-9">
                <SelectValue placeholder={t("roommates.form.anyGender", "Any Gender")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">{t("roommates.form.anyGender", "Any Gender")}</SelectItem>
                <SelectItem value="Female">{t("roommates.form.femaleOnly", "Female Only")}</SelectItem>
                <SelectItem value="Male">{t("roommates.form.maleOnly", "Male Only")}</SelectItem>
                <SelectItem value="Any">{t("roommates.habits.anyMixed", "Mixed / Flexible")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Key Amenities */}
          <div className="space-y-2 col-span-1 sm:col-span-2">
            <Label className="text-xs font-medium text-muted-foreground">
              {t("roommates.filters.amenities", "Amenities & Lifestyle")}
            </Label>
            <div className="flex flex-wrap gap-4 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={filters.hasPrivateBathroom || false}
                  onCheckedChange={(checked) =>
                    onFilterChange({ ...filters, hasPrivateBathroom: !!checked, page: 1 })
                  }
                />
                <span>{t("roommates.form.privateBath", "Private Bathroom")}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={filters.hasWifi || false}
                  onCheckedChange={(checked) =>
                    onFilterChange({ ...filters, hasWifi: !!checked, page: 1 })
                  }
                />
                <span>{t("roommates.form.fastWifi", "Wifi Included")}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={filters.isFurnished || false}
                  onCheckedChange={(checked) =>
                    onFilterChange({ ...filters, isFurnished: !!checked, page: 1 })
                  }
                />
                <span>{t("roommates.form.furnished", "Furnished")}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={filters.petsAllowed || false}
                  onCheckedChange={(checked) =>
                    onFilterChange({ ...filters, petsAllowed: !!checked, page: 1 })
                  }
                />
                <span>{t("roommates.form.petsAllowed", "Pets Allowed")}</span>
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

