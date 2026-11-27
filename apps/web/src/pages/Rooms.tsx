import { useTranslation } from "react-i18next";
import { useState, useMemo } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import RoomCard from "@/components/rooms/RoomCard";
import SearchBar from "@/components/rooms/SearchBar";
import { facilities } from "@/data/mockData";
import { SearchFilters } from "@/types/room";
import { fetchApprovedRooms, ROOMS_PAGE_SIZE, type RoomListItem } from "@/lib/rooms";
import RoomMap from "@/components/rooms/RoomMap";
import { SlidersHorizontal, X, Map as MapIcon, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const Rooms = () => {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<SearchFilters>({});
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [view, setView] = useState<"grid" | "map">("grid");

  // Filtering + paging happen in the database, so page weight stays constant
  // no matter how large the catalog or how many people are browsing.
  const {
    data,
    isLoading: loading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["rooms", "list", filters, selectedFacilities],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      fetchApprovedRooms({
        limit: ROOMS_PAGE_SIZE,
        cursor: pageParam,
        city: filters.city,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        facilities: selectedFacilities,
      }),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

  const filteredRooms: RoomListItem[] = useMemo(
    () => data?.pages.flatMap((p) => p.items) ?? [],
    [data]
  );

  const handleSearch = (newFilters: Partial<SearchFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const toggleFacility = (facility: string) => {
    setSelectedFacilities((prev) =>
      prev.includes(facility)
        ? prev.filter((f) => f !== facility)
        : [...prev, facility]
    );
  };

  const clearFilters = () => {
    setFilters({});
    setSelectedFacilities([]);
  };

  const activeFiltersCount =
    (filters.city && filters.city !== "any" ? 1 : 0) +
    (filters.minPrice ? 1 : 0) +
    (filters.maxPrice ? 1 : 0) +
    selectedFacilities.length;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 pb-20 md:pb-0">
        {/* Page Header */}
        <div className="bg-muted border-b border-border">
          <div className="container py-8">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
              {t("rooms.title")}
            </h1>
            <p className="text-muted-foreground">
              {t(filteredRooms.length === 1 ? "rooms.countOne" : "rooms.countOther", { count: filteredRooms.length })}
            </p>
          </div>
        </div>

        <div className="container py-6">
          {/* Search & Filters Bar */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1">
              <SearchBar onSearch={handleSearch} />
            </div>

            {/* Filters Button */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="relative">
                  <SlidersHorizontal className="w-4 h-4" />
                  {t("rooms.filters")}
                  {activeFiltersCount > 0 && (
                    <Badge className="absolute -top-2 -right-2 w-5 h-5 p-0 flex items-center justify-center text-xs">
                      {activeFiltersCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>{t("rooms.filters")}</SheetTitle>
                </SheetHeader>
                <div className="py-6 space-y-6">
                  {/* Facilities */}
                  <div>
                    <h4 className="font-medium text-foreground mb-4">{t("rooms.facilities")}</h4>
                    <div className="space-y-3">
                      {facilities.map((facility) => (
                        <div key={facility} className="flex items-center gap-3">
                          <Checkbox
                            id={facility}
                            checked={selectedFacilities.includes(facility)}
                            onCheckedChange={() => toggleFacility(facility)}
                          />
                          <Label htmlFor={facility} className="text-sm cursor-pointer">
                            {facility}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Clear Filters */}
                  {activeFiltersCount > 0 && (
                    <Button
                      variant="outline"
                      onClick={clearFilters}
                      className="w-full"
                    >
                      <X className="w-4 h-4" />
                      {t("rooms.clearAll")}
                    </Button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Active Filters */}
          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {filters.city && filters.city !== "any" && (
                <Badge variant="secondary" className="gap-1">
                  {filters.city}
                  <button onClick={() => setFilters((prev) => ({ ...prev, city: undefined }))}>
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              {filters.minPrice && (
                <Badge variant="secondary" className="gap-1">
                  {t("rooms.min")}: {filters.minPrice} {t("common.currency")}
                  <button onClick={() => setFilters((prev) => ({ ...prev, minPrice: undefined }))}>
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              {filters.maxPrice && (
                <Badge variant="secondary" className="gap-1">
                  {t("rooms.max")}: {filters.maxPrice} {t("common.currency")}
                  <button onClick={() => setFilters((prev) => ({ ...prev, maxPrice: undefined }))}>
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              {selectedFacilities.map((facility) => (
                <Badge key={facility} variant="secondary" className="gap-1">
                  {facility}
                  <button onClick={() => toggleFacility(facility)}>
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}

          {/* View toggle */}
          <div className="flex justify-end mb-4">
            <div className="inline-flex rounded-lg border border-border overflow-hidden">
              <Button
                variant={view === "grid" ? "default" : "ghost"}
                size="sm"
                className="rounded-none gap-1"
                onClick={() => setView("grid")}
              >
                <LayoutGrid className="w-4 h-4" /> {t("rooms.grid")}
              </Button>
              <Button
                variant={view === "map" ? "default" : "ghost"}
                size="sm"
                className="rounded-none gap-1"
                onClick={() => setView("map")}
              >
                <MapIcon className="w-4 h-4" /> {t("rooms.map")}
              </Button>
            </div>
          </div>

          {/* Map View */}
          {!loading && view === "map" && (
            <RoomMap
              height="520px"
              points={(filteredRooms as RoomListItem[])
                .filter((r) => r.latitude != null && r.longitude != null)
                .map((r) => ({
                  id: r.id,
                  title: r.title,
                  price: r.price,
                  latitude: r.latitude as number,
                  longitude: r.longitude as number,
                  linkTo: `/rooms/${r.id}`,
                }))}
            />
          )}

          {/* Rooms Grid */}
          {view === "map" ? null : loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-80 rounded-xl" />
              ))}
            </div>
          ) : filteredRooms.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRooms.map((room) => (
                  <RoomCard key={room.id} room={room} />
                ))}
              </div>
              {hasNextPage && (
                <div className="flex justify-center mt-8">
                  <Button
                    variant="outline"
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                  >
                    {isFetchingNextPage ? t("common.loading") : t("rooms.loadMore")}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">
                {t("rooms.empty")}
              </p>
              <Button variant="outline" onClick={clearFilters} className="mt-4">
                {t("rooms.clearFilters")}
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
};

export default Rooms;
