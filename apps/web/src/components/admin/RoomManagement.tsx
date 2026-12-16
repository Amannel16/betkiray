import { track } from "@/lib/analytics";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, Search, Home, MapPin, Eye, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

type ApprovalStatus = "pending" | "approved" | "rejected";

interface RoomWithOwner {
  id: string;
  title: string;
  shortDescription?: string;
  short_description?: string;
  city: string;
  area: string;
  price: number;
  size: number;
  roomsCount?: number;
  rooms_count?: number;
  bathrooms: number;
  facilities: string[];
  isAvailable?: boolean;
  is_available?: boolean;
  status: ApprovalStatus;
  createdAt?: string;
  created_at?: string;
  ownerName?: string;
  owner_name?: string;
  ownerEmail?: string;
  owner_email?: string;
}

const RoomManagement = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ApprovalStatus | "all">("all");
  const [selectedRoom, setSelectedRoom] = useState<RoomWithOwner | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: rooms, isLoading } = useQuery({
    queryKey: ["admin-rooms", statusFilter],
    queryFn: async () => {
      const queryParam = statusFilter !== "all" ? `?status=${statusFilter}` : "";
      const res = await api.get<RoomWithOwner[]>(`/admin/rooms${queryParam}`);
      if (!res.success || !res.data) {
        throw new Error(res.message || "Failed to load rooms");
      }
      return res.data;
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ roomId, status }: { roomId: string; status: ApprovalStatus }) => {
      const res = await api.patch(`/admin/rooms/${roomId}/status`, { status });
      if (!res.success) {
        throw new Error(res.message || "Failed to update room status");
      }
      return res.data;
    },
    onSuccess: (_, variables) => {
      if (variables.status === "approved") track("listing_approved");
      queryClient.invalidateQueries({ queryKey: ["admin-rooms"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      setSelectedRoom(null);
      toast({
        title: "Room updated",
        description: "Room status has been updated successfully.",
      });
    },
    onError: (error: unknown) => {
      const msg = error instanceof Error ? error.message : "Failed to update room status.";
      toast({
        title: "Error",
        description: msg,
        variant: "destructive",
      });
      console.error(error);
    },
  });

  const filteredRooms = rooms?.filter((room) => {
    const title = room.title || "";
    const city = room.city || "";
    const owner = room.ownerName || room.owner_name || "";
    const q = searchQuery.toLowerCase();
    return title.toLowerCase().includes(q) || city.toLowerCase().includes(q) || owner.toLowerCase().includes(q);
  });

  const getStatusBadge = (status: ApprovalStatus) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Pending</Badge>;
      case "approved":
        return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">Approved</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20">Rejected</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full max-w-sm" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search rooms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as ApprovalStatus | "all")}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Room</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRooms?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No rooms found
                </TableCell>
              </TableRow>
            ) : (
              filteredRooms?.map((room) => {
                const ownerName = room.ownerName || room.owner_name || "Unknown";
                const roomsCount = room.roomsCount ?? room.rooms_count ?? 1;
                return (
                  <TableRow key={room.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Home className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground line-clamp-1">{room.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {room.size} m² · {roomsCount} rooms
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        {room.city}, {room.area}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 font-medium">
                        {room.price.toLocaleString()} Birr/mo
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-muted-foreground">{ownerName}</p>
                    </TableCell>
                    <TableCell>{getStatusBadge(room.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedRoom(room)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        {room.status !== "approved" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-green-600 hover:text-green-700 hover:bg-green-50"
                            onClick={() => updateStatusMutation.mutate({ roomId: room.id, status: "approved" })}
                            disabled={updateStatusMutation.isPending}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        )}
                        {room.status !== "rejected" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => updateStatusMutation.mutate({ roomId: room.id, status: "rejected" })}
                            disabled={updateStatusMutation.isPending}
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Room Detail Dialog */}
      <Dialog open={!!selectedRoom} onOpenChange={() => setSelectedRoom(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedRoom?.title}</DialogTitle>
            <DialogDescription>
              Review room details before approving or rejecting
            </DialogDescription>
          </DialogHeader>
          
          {selectedRoom && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="font-medium">{selectedRoom.city}, {selectedRoom.area}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Price</p>
                  <p className="font-medium">{selectedRoom.price.toLocaleString()} Birr/month</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Size</p>
                  <p className="font-medium">{selectedRoom.size} m²</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Rooms & Bathrooms</p>
                  <p className="font-medium">
                    {selectedRoom.roomsCount ?? selectedRoom.rooms_count ?? 1} rooms, {selectedRoom.bathrooms} bath
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Description</p>
                <p className="text-foreground">{selectedRoom.shortDescription || selectedRoom.short_description}</p>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Facilities</p>
                <div className="flex flex-wrap gap-2">
                  {(selectedRoom.facilities || []).map((facility) => (
                    <Badge key={facility} variant="secondary">{facility}</Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Owner</p>
                <p className="text-foreground">
                  {selectedRoom.ownerName || selectedRoom.owner_name} ({selectedRoom.ownerEmail || selectedRoom.owner_email})
                </p>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="w-4 h-4" />
                Submitted on {format(new Date(selectedRoom.createdAt || selectedRoom.created_at || Date.now()), "MMMM d, yyyy")}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                {selectedRoom.status !== "approved" && (
                  <Button
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => updateStatusMutation.mutate({ roomId: selectedRoom.id, status: "approved" })}
                    disabled={updateStatusMutation.isPending}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve Room
                  </Button>
                )}
                {selectedRoom.status !== "rejected" && (
                  <Button
                    variant="destructive"
                    onClick={() => updateStatusMutation.mutate({ roomId: selectedRoom.id, status: "rejected" })}
                    disabled={updateStatusMutation.isPending}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Reject Room
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RoomManagement;
