import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, PlusCircle, Users, ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import { Button } from "@/components/ui/button";
import { roommatesApi } from "@/features/roommates/services/roommatesApi";
import { RoommateListingCard } from "@/features/roommates/components/RoommateListingCard";
import { RoommateSearchFilters } from "@/features/roommates/components/RoommateSearchFilters";
import { SafetyGuidanceBanner } from "@/features/roommates/components/SafetyGuidanceBanner";
import { RoommateSearchFiltersQuery, RoommateListingType } from "@/features/roommates/types";
import { useTranslation } from "react-i18next";

const FindRoommatePage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read initial params
  const [filters, setFilters] = useState<RoommateSearchFiltersQuery>({
    page: Number(searchParams.get("page")) || 1,
    limit: 12,
    listingType: (searchParams.get("listingType") as RoommateListingType) || undefined,
    city: searchParams.get("city") || undefined,
    subcity: searchParams.get("subcity") || undefined,
    maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
    sortBy: (searchParams.get("sortBy") as any) || "newest",
  });

  // Keep query params synced with URL
  const handleFilterChange = (newFilters: RoommateSearchFiltersQuery) => {
    setFilters(newFilters);
    const params = new URLSearchParams();
    if (newFilters.page && newFilters.page > 1) params.set("page", String(newFilters.page));
    if (newFilters.listingType) params.set("listingType", newFilters.listingType);
    if (newFilters.city) params.set("city", newFilters.city);
    if (newFilters.subcity) params.set("subcity", newFilters.subcity);
    if (newFilters.maxPrice) params.set("maxPrice", String(newFilters.maxPrice));
    if (newFilters.sortBy) params.set("sortBy", newFilters.sortBy);
    setSearchParams(params);
  };

  const handleReset = () => {
    const defaultFilters: RoommateSearchFiltersQuery = {
      page: 1,
      limit: 12,
      sortBy: "newest",
    };
    setFilters(defaultFilters);
    setSearchParams(new URLSearchParams());
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["roommate-search", filters],
    queryFn: () => roommatesApi.searchListings(filters),
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 pb-20 md:pb-0">
        <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 max-w-7xl space-y-6">
          {/* Top Title Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                <Users className="w-4 h-4" />
                <span>{t("roommates.browse.directoryTitle", "Roommate Discovery Directory")}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mt-0.5">
                {t("roommates.browse.mainHeading", "Browse Roommates & Shared Spaces")}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                {data ? `${data.total} ${t("roommates.browse.listingsFound", "listings found")}` : t("roommates.browse.searching", "Searching verified listings...")}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link to="/roommates/new">
                <Button size="sm" className="font-semibold text-xs gap-1.5 shadow-sm">
                  <PlusCircle className="w-4 h-4" />
                  {t("roommates.browse.postBtn", "Post Room / Request")}
                </Button>
              </Link>
            </div>
          </div>

          <SafetyGuidanceBanner compact />

          {/* Search Filters */}
          <RoommateSearchFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleReset}
          />

          {/* Listings Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pt-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="h-80 rounded-2xl bg-muted/60 animate-pulse border border-border" />
              ))}
            </div>
          ) : isError ? (
            <div className="text-center py-16 rounded-2xl border border-destructive/20 bg-destructive/5 p-8 max-w-md mx-auto space-y-3">
              <p className="text-sm font-semibold text-destructive">{t("roommates.browse.failedToLoad", "Failed to load roommate listings.")}</p>
              <Button size="sm" variant="outline" onClick={() => refetch()}>
                {t("roommates.browse.retry", "Retry Search")}
              </Button>
            </div>
          ) : data?.listings && data.listings.length > 0 ? (
            <div className="space-y-8 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {data.listings.map((listing) => (
                  <RoommateListingCard key={listing.id} listing={listing} />
                ))}
              </div>

              {/* Pagination Controls */}
              {data.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6 border-t border-border/60">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={filters.page === 1}
                    onClick={() => handleFilterChange({ ...filters, page: (filters.page || 1) - 1 })}
                    className="text-xs gap-1"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    {t("common.previous", "Previous")}
                  </Button>

                  <div className="text-xs font-medium text-muted-foreground px-3">
                    {t("common.page", "Page")} {data.page} {t("common.of", "of")} {data.totalPages}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={filters.page === data.totalPages}
                    onClick={() => handleFilterChange({ ...filters, page: (filters.page || 1) + 1 })}
                    className="text-xs gap-1"
                  >
                    {t("common.next", "Next")}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-20 rounded-2xl border border-dashed border-border bg-card p-8 max-w-lg mx-auto space-y-3">
              <Users className="w-12 h-12 text-muted-foreground mx-auto" />
              <h3 className="font-bold text-lg text-foreground">{t("roommates.browse.noListingsFound", "No roommate listings found")}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t("roommates.browse.noListingsDesc", "We couldn't find any listings matching your active filters. Try broadening your location or budget range.")}
              </p>
              <div className="flex items-center justify-center gap-2 pt-2">
                <Button size="sm" variant="outline" onClick={handleReset}>
                  {t("roommates.browse.clearAllFilters", "Clear All Filters")}
                </Button>
                <Link to="/roommates/new">
                  <Button size="sm">{t("roommates.browse.createThisListing", "Create This Listing")}</Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
};

export default FindRoommatePage;

