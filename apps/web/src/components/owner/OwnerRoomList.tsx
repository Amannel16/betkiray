import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Edit,
  Trash2,
  Eye,
  EyeOff,
  MapPin,
  Maximize2,
  BedDouble,
  Bath,
  AlertCircle
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export interface RoomWithImages {
  id: string;
  title: string;
  shortDescription?: string;
  short_description?: string;
  description: string;
  size: number;
  rooms?: number;
  roomsCount?: number;
  rooms_count?: number;
  bathrooms: number;
  price: number;
  city?: string;
  area?: string;
  location?: { city: string; area: string };
  facilities: string[];
  status: "pending" | "approved" | "rejected";
  isAvailable?: boolean;
  is_available?: boolean;
  createdAt?: string;
  created_at?: string;
  images: { id: string; url: string; description?: string | null; display_order?: number; displayOrder?: number }[];
}

interface OwnerRoomListProps {
  onEdit: (room: RoomWithImages) => void;
}

const OwnerRoomList = ({ onEdit }: OwnerRoomListProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [rooms, setRooms] = useState<RoomWithImages[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRooms = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const res = await api.get<RoomWithImages[]>("/rooms/owner/me");
      if (res.success && res.data) {
        setRooms(res.data);
      }
    } catch (error) {
      console.error("Error fetching rooms:", error);
      toast({
        title: "Error",
        description: "Failed to load rooms",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const handleDelete = async (roomId: string) => {
    try {
      const res = await api.delete(`/rooms/${roomId}`);
      if (!res.success) {
        throw new Error(res.message || "Failed to delete room");
      }

      setRooms((prev) => prev.filter((r) => r.id !== roomId));
      toast({
        title: "Room deleted",
        description: "The room listing has been removed.",
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Failed to delete room";
      toast({
        title: "Error",
        description: msg,
        variant: "destructive",
      });
    }
  };

  const toggleAvailability = async (roomId: string, currentStatus: boolean) => {
    const nextStatus = !currentStatus;
    try {
      const res = await api.patch(`/rooms/${roomId}/availability`, {
        isAvailable: nextStatus,
      });

      if (!res.success) {
        throw new Error(res.message || "Failed to update room availability");
      }

      setRooms((prev) =>
        prev.map((r) =>
          r.id === roomId
            ? { ...r, isAvailable: nextStatus, is_available: nextStatus }
            : r
        )
      );

      toast({
        title: nextStatus ? "Room visible" : "Room hidden",
        description: nextStatus
          ? "The room is now visible in listings."
          : "The room is now hidden from listings.",
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Failed to update room availability";
      toast({
        title: "Error",
        description: msg,
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <Skeleton className="h-40 rounded-t-lg" />
            <CardContent className="p-4 space-y-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-8 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <Card className="p-8 text-center">
        <AlertCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No rooms yet</h3>
        <p className="text-muted-foreground">
          You haven't created any room listings yet. Click "Add New Room" to get started.
        </p>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {rooms.map((room) => {
        const isAvail = room.isAvailable ?? room.is_available ?? true;
        const city = room.location?.city || room.city || "";
        const area = room.location?.area || room.area || "";
        const count = room.rooms ?? room.roomsCount ?? room.rooms_count ?? 1;

        return (
          <Card key={room.id} className="overflow-hidden">
            <div className="relative h-40 bg-muted">
              {room.images && room.images.length > 0 ? (
                <img
                  src={room.images[0].url}
                  alt={room.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  No image
                </div>
              )}
              <div className="absolute top-2 right-2 flex gap-2">
                {getStatusBadge(room.status)}
                {!isAvail && (
                  <Badge variant="outline" className="bg-background/80">Hidden</Badge>
                )}
              </div>
            </div>

            <CardContent className="p-4 space-y-3">
              <div>
                <h3 className="font-semibold line-clamp-1">{room.title}</h3>
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="w-3 h-3 mr-1" />
                  {area}, {city}
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Maximize2 className="w-3 h-3" />
                  {room.size} sqm
                </span>
                <span className="flex items-center gap-1">
                  <BedDouble className="w-3 h-3" />
                  {count}
                </span>
                <span className="flex items-center gap-1">
                  <Bath className="w-3 h-3" />
                  {room.bathrooms}
                </span>
              </div>

              <div className="text-lg font-bold text-primary">
                {room.price.toLocaleString()} Birr/mo
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => onEdit(room)}
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleAvailability(room.id, isAvail)}
                >
                  {isAvail ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Room</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{room.title}"? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(room.id)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default OwnerRoomList;
