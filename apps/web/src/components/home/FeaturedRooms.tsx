import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import RoomCard from "@/components/rooms/RoomCard";
import { fetchApprovedRooms } from "@/lib/rooms";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Skeleton } from "@/components/ui/skeleton";

const FeaturedRooms = () => {
  const { t } = useTranslation();
  const { data, isLoading: loading } = useQuery({
    queryKey: ["rooms", "featured", 6],
    queryFn: () => fetchApprovedRooms({ limit: 6 }),
  });

  const rooms = Array.isArray(data?.items) ? data.items : [];

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
              {t("featured.title")}
            </h2>
            <p className="mt-2 text-muted-foreground max-w-lg">
              {t("featured.subtitle")}
            </p>
          </div>
          <Link to="/rooms">
            <Button variant="outline" className="group">
              {t("featured.viewAll")}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-80 rounded-xl" />
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">
            {t("featured.empty")}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedRooms;
