import { track } from "@/lib/analytics";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, DollarSign, Home, Users, Sparkles, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cities } from "@/data/mockData";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  onSearch?: (filters: { city?: string; minPrice?: number; maxPrice?: number; type?: string }) => void;
  variant?: "hero" | "compact";
}

const PROPERTY_TYPES = [
  { value: "any", label: "All Property Types" },
  { value: "single_room", label: "Single Room (የግል ክፍል)" },
  { value: "shared_room", label: "Shared Room (የጋራ ክፍል)" },
  { value: "studio", label: "Studio / Condo (ኮንዶሚኒየም)" },
  { value: "apartment", label: "Apartment (አፓርታማ)" },
];

const POPULAR_AREAS = [
  "Bole",
  "Kazanchis",
  "CMC",
  "Sarbet",
  "Piassa",
  "Megenagna",
  "Hawassa",
];

const SearchBar = ({ onSearch, variant = "compact" }: SearchBarProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"rooms" | "roommates">("rooms");
  const [city, setCity] = useState<string>("");
  const [propertyType, setPropertyType] = useState<string>("any");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");

  const handleSearch = () => {
    track("search");
    if (activeTab === "roommates") {
      navigate(`/roommates${city && city !== "any" ? `?city=${encodeURIComponent(city)}` : ""}`);
      return;
    }

    if (onSearch) {
      onSearch({
        city: city === "any" ? undefined : city || undefined,
        minPrice: minPrice ? parseInt(minPrice) : undefined,
        maxPrice: maxPrice ? parseInt(maxPrice) : undefined,
        type: propertyType === "any" ? undefined : propertyType,
      });
    } else {
      const params = new URLSearchParams();
      if (city && city !== "any") params.set("city", city);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (propertyType && propertyType !== "any") params.set("type", propertyType);
      navigate(`/rooms?${params.toString()}`);
    }
  };

  const handleQuickChipClick = (filter: { city?: string; maxPrice?: string }) => {
    if (filter.city) setCity(filter.city);
    if (filter.maxPrice) setMaxPrice(filter.maxPrice);
    if (onSearch) {
      onSearch({
        city: filter.city,
        maxPrice: filter.maxPrice ? parseInt(filter.maxPrice) : undefined,
      });
    }
  };

  if (variant === "hero") {
    return (
      <div className="w-full max-w-4xl space-y-3">
        {/* Search Mode Pill Switcher (Airbnb style) */}
        <div className="inline-flex p-1 rounded-full bg-background/90 backdrop-blur-md border border-border/70 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab("rooms")}
            className={cn(
              "flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200",
              activeTab === "rooms"
                ? "bg-primary text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Rent a Room or Home</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("roommates")}
            className={cn(
              "flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200",
              activeTab === "roommates"
                ? "bg-primary text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Find Roommates</span>
          </button>
        </div>

        {/* Floating Airbnb Segmented Search Bar */}
        <div className="bg-card/95 backdrop-blur-xl rounded-3xl shadow-xl border border-border/80 p-2 md:p-3 transition-all hover:border-primary/40">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-border/60">
            {/* Location / Where */}
            <div className="md:col-span-4 px-4 py-2 hover:bg-muted/40 rounded-2xl transition-colors cursor-pointer">
              <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
                {t("search.location", "Where")}
              </label>
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger className="border-0 p-0 h-auto text-foreground font-semibold focus:ring-0 shadow-none text-sm sm:text-base">
                  <SelectValue placeholder={t("search.selectCity", "Addis Ababa, Hawassa...")} />
                </SelectTrigger>
                <SelectContent className="rounded-xl shadow-lg border-border max-h-72">
                  <SelectItem value="any">{t("search.anyLocation", "Any City / Area in Ethiopia")}</SelectItem>
                  {cities.map((c) => (
                    <SelectItem key={c} value={c} className="font-medium">
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Price Budget */}
            <div className="md:col-span-4 px-4 py-2 hover:bg-muted/40 rounded-2xl transition-colors">
              <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
                {t("search.maxPrice", "Max Monthly Budget")}
              </label>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Input
                  type="number"
                  placeholder="e.g. 10,000 ETB"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="border-0 p-0 h-auto text-foreground font-semibold focus-visible:ring-0 shadow-none text-sm sm:text-base placeholder:text-muted-foreground/60"
                />
                <span className="text-xs font-bold text-muted-foreground shrink-0 bg-muted px-2 py-0.5 rounded-md">
                  ETB
                </span>
              </div>
            </div>

            {/* Property Type / Roommate Preference */}
            <div className="md:col-span-4 pl-4 pr-2 py-2 flex items-center justify-between gap-2 hover:bg-muted/40 rounded-2xl transition-colors">
              <div className="flex-1">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
                  {activeTab === "rooms" ? "Property Type" : "Roommate Style"}
                </label>
                {activeTab === "rooms" ? (
                  <Select value={propertyType} onValueChange={setPropertyType}>
                    <SelectTrigger className="border-0 p-0 h-auto text-foreground font-semibold focus:ring-0 shadow-none text-sm sm:text-base truncate">
                      <SelectValue placeholder="All Property Types" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl shadow-lg border-border">
                      {PROPERTY_TYPES.map((pt) => (
                        <SelectItem key={pt.value} value={pt.value} className="font-medium">
                          {pt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <span className="text-xs sm:text-sm font-semibold text-foreground">
                    Shared Apartment / Room
                  </span>
                )}
              </div>

              {/* Instant Search Button */}
              <Button
                size="lg"
                onClick={handleSearch}
                className="rounded-2xl bg-gradient-to-r from-[#E05638] to-[#FF5A5F] hover:opacity-95 text-white font-bold px-5 sm:px-6 shadow-md transition-all shrink-0 hover:scale-[1.02] active:scale-[0.98]"
              >
                <Search className="w-4 h-4 sm:mr-1.5" />
                <span className="hidden sm:inline">{t("search.search", "Search")}</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Filter Chips (Airbnb / Booking style) */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
          <span className="text-white/80 font-medium mr-1 hidden sm:inline flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-300" /> Popular:
          </span>
          {POPULAR_AREAS.map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => handleQuickChipClick({ city: area })}
              className={cn(
                "px-3 py-1 rounded-full backdrop-blur-md transition-all text-xs font-semibold",
                city === area
                  ? "bg-white text-foreground shadow-xs font-bold"
                  : "bg-white/20 text-white hover:bg-white/30 border border-white/20"
              )}
            >
              {area}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleQuickChipClick({ maxPrice: "10000" })}
            className="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white border border-white/20 backdrop-blur-md transition-all text-xs font-semibold"
          >
            Under 10,000 ETB
          </button>
        </div>
      </div>
    );
  }

  // Compact variant for search header / browse page
  return (
    <div className="flex flex-col sm:flex-row gap-2.5 bg-card p-2 rounded-2xl border border-border shadow-xs">
      <div className="relative flex-1">
        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Select value={city} onValueChange={setCity}>
          <SelectTrigger className="pl-10 rounded-xl border-border bg-background h-10 font-medium">
            <SelectValue placeholder={t("search.selectLocation", "Select Area / City")} />
          </SelectTrigger>
          <SelectContent className="rounded-xl shadow-lg border-border">
            <SelectItem value="any">{t("search.anyLocation", "Any City / Area")}</SelectItem>
            {cities.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2 flex-1">
        <div className="relative flex-1">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="number"
            placeholder={t("search.minPricePlaceholder", "Min ETB")}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="pl-8 rounded-xl border-border bg-background h-10"
          />
        </div>
        <div className="relative flex-1">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="number"
            placeholder={t("search.maxPricePlaceholder", "Max ETB")}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="pl-8 rounded-xl border-border bg-background h-10"
          />
        </div>
      </div>

      <Button
        onClick={handleSearch}
        className="rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold h-10 px-5 gap-1.5 shrink-0"
      >
        <Search className="w-4 h-4" />
        <span>{t("search.search", "Search")}</span>
      </Button>
    </div>
  );
};

export default SearchBar;
