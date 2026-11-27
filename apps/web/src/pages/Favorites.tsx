import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import { Button } from "@/components/ui/button";
import { Heart, Search, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useFavorites } from "@/hooks/useFavorites";
import RoomCard from "@/components/rooms/RoomCard";
import { Room } from "@/types/room";

const Favorites = () => {
  const { favoriteRooms, isRoomsLoading } = useFavorites();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 pb-20 md:pb-0">
        {/* Page Header */}
        <div className="bg-muted border-b border-border">
          <div className="container py-8">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
              Saved Rooms
            </h1>
            <p className="text-muted-foreground">
              Your favorite rooms in one place
            </p>
          </div>
        </div>

        <div className="container py-12">
          {isRoomsLoading ? (
            <div className="flex justify-center items-center py-24">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : favoriteRooms.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                <Heart className="w-10 h-10 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                No saved rooms yet
              </h2>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Start browsing and save rooms you're interested in by clicking the heart icon on any listing.
              </p>
              <Link to="/rooms">
                <Button>
                  <Search className="w-4 h-4 mr-2" />
                  Browse Rooms
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favoriteRooms.map((room) => (
                <RoomCard key={room.id} room={room as unknown as Room} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
};

export default Favorites;
