import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Search, MapPin, DollarSign, SlidersHorizontal } from "lucide-react";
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
  onSearch?: (filters: { city?: string; minPrice?: number; maxPrice?: number }) => void;
  variant?: "hero" | "compact";
}

const SearchBar = ({ onSearch, variant = "compact" }: SearchBarProps) => {
  const { t } = useTranslation();
  const [city, setCity] = useState<string>("");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");

  const handleSearch = () => {
    onSearch?.({
      city: city || undefined,
      minPrice: minPrice ? parseInt(minPrice) : undefined,
      maxPrice: maxPrice ? parseInt(maxPrice) : undefined,
    });
  };

  if (variant === "hero") {
    return (
      <div className="bg-card rounded-2xl shadow-elevated p-2 md:p-3">
        <div className="flex flex-col md:flex-row gap-2 md:gap-0">
          {/* Location */}
          <div className="flex-1 px-4 py-2 md:border-r border-border">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {t("search.location")}
            </label>
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger className="border-0 p-0 h-auto text-foreground font-medium focus:ring-0 shadow-none">
                <SelectValue placeholder={t("search.selectCity")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">{t("search.anyLocation")}</SelectItem>
                {cities.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Min Price */}
          <div className="flex-1 px-4 py-2 md:border-r border-border">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {t("search.minPrice")}
            </label>
            <div className="flex items-center gap-1">
              <span className="text-muted-foreground text-sm">{t("common.currency")}</span>
              <Input
                type="number"
                placeholder={t("search.noMin")}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="border-0 p-0 h-auto text-foreground font-medium focus-visible:ring-0 shadow-none"
              />
            </div>
          </div>

          {/* Max Price */}
          <div className="flex-1 px-4 py-2">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {t("search.maxPrice")}
            </label>
            <div className="flex items-center gap-1">
              <span className="text-muted-foreground text-sm">{t("common.currency")}</span>
              <Input
                type="number"
                placeholder={t("search.noMax")}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="border-0 p-0 h-auto text-foreground font-medium focus-visible:ring-0 shadow-none"
              />
            </div>
          </div>

          {/* Search Button */}
          <div className="p-1">
            <Button 
              variant="hero" 
              size="lg" 
              onClick={handleSearch}
              className="w-full md:w-auto md:px-8"
            >
              <Search className="w-5 h-5" />
              <span className="md:hidden lg:inline">{t("search.search")}</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="relative flex-1">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Select value={city} onValueChange={setCity}>
          <SelectTrigger className="pl-10">
            <SelectValue placeholder={t("search.selectLocation")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">{t("search.anyLocation")}</SelectItem>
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
            placeholder={t("search.minPricePlaceholder")}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="pl-8"
          />
        </div>
        <div className="relative flex-1">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="number"
            placeholder={t("search.maxPricePlaceholder")}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      <Button onClick={handleSearch}>
        <Search className="w-4 h-4" />
        {t("search.search")}
      </Button>
    </div>
  );
};

export default SearchBar;
