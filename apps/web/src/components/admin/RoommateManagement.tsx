import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { roommatesApi } from "@/features/roommates/services/roommatesApi";
import { RoommateListing, RoommateListingStatus } from "@/features/roommates/types";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, XCircle, Search, ExternalLink, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";

export const RoommateManagement = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedListing, setSelectedListing] = useState<RoommateListing | null>(null);
  const [rejectionNotes, setRejectionNotes] = useState("");
  const [isRejectOpen, setIsRejectOpen] = useState(false);

  const { data: listings, isLoading } = useQuery({
    queryKey: ["admin-roommates-pending"],
    queryFn: () => roommatesApi.getAdminPending(),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({
      id,
      status,
      notes,
    }: {
      id: string;
      status: "APPROVED" | "REJECTED" | "SUSPENDED";
      notes?: string;
    }) => roommatesApi.updateAdminStatus(id, status, notes),
    onSuccess: (_, variables) => {
      toast.success(
        variables.status === "APPROVED"
          ? "Roommate listing approved successfully!"
          : "Roommate listing rejected."
      );
      queryClient.invalidateQueries({ queryKey: ["admin-roommates-pending"] });
      setIsRejectOpen(false);
      setSelectedListing(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update listing status");
    },
  });

  const handleApprove = (listing: RoommateListing) => {
    updateStatusMutation.mutate({ id: listing.id, status: "APPROVED" });
  };

  const handleRejectClick = (listing: RoommateListing) => {
    setSelectedListing(listing);
    setRejectionNotes("");
    setIsRejectOpen(true);
  };

  const handleConfirmReject = () => {
    if (!selectedListing) return;
    updateStatusMutation.mutate({
      id: selectedListing.id,
      status: "REJECTED",
      notes: rejectionNotes || "Does not meet community guidelines",
    });
  };

  const filteredListings = (listings || []).filter((l) =>
    l.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.user?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search pending roommate listings..."
            className="pl-9 text-xs"
          />
        </div>
        <Badge variant="outline" className="text-xs">
          {filteredListings.length} pending approval
        </Badge>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Listing Details</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Monthly Share</TableHead>
              <TableHead>Host / Lister</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground text-xs">
                  Loading pending listings...
                </TableCell>
              </TableRow>
            ) : filteredListings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground text-xs">
                  No pending roommate listings to review.
                </TableCell>
              </TableRow>
            ) : (
              filteredListings.map((listing) => (
                <TableRow key={listing.id}>
                  <TableCell className="font-medium max-w-xs truncate">
                    <div className="flex flex-col">
                      <span className="font-semibold text-xs text-foreground truncate">
                        {listing.title}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {listing.accommodationType.replace(/_/g, " ")}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant={
                        listing.listingType === "OFFERING_SHARED_ROOM" ? "default" : "secondary"
                      }
                      className="text-[10px]"
                    >
                      {listing.listingType === "OFFERING_SHARED_ROOM" ? "Offering Room" : "Seeking Room"}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-xs">
                    {listing.subcity ? `${listing.subcity}, ` : ""}
                    {listing.city}
                  </TableCell>

                  <TableCell className="text-xs font-bold text-foreground">
                    {listing.monthlyContribution.toLocaleString()} ETB
                  </TableCell>

                  <TableCell className="text-xs">
                    <div className="flex flex-col">
                      <span className="font-medium">{listing.user?.fullName || "User"}</span>
                      <span className="text-[10px] text-muted-foreground">{listing.user?.email}</span>
                    </div>
                  </TableCell>

                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(listing.createdAt).toLocaleDateString()}
                  </TableCell>

                  <TableCell className="text-right space-x-1">
                    <Link to={`/roommates/${listing.id}`} target="_blank">
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Button>
                    </Link>

                    <Button
                      size="sm"
                      onClick={() => handleApprove(listing)}
                      disabled={updateStatusMutation.isPending}
                      className="h-7 px-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <CheckCircle className="w-3.5 h-3.5 mr-1" />
                      Approve
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRejectClick(listing)}
                      disabled={updateStatusMutation.isPending}
                      className="h-7 px-2 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-500/10"
                    >
                      <XCircle className="w-3.5 h-3.5 mr-1" />
                      Reject
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Reject dialog */}
      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Roommate Listing</DialogTitle>
            <DialogDescription className="text-xs">
              Provide feedback or a moderation note for rejecting "{selectedListing?.title}".
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={rejectionNotes}
            onChange={(e) => setRejectionNotes(e.target.value)}
            placeholder="Moderation reason..."
            rows={3}
            className="text-xs"
          />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsRejectOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleConfirmReject}
              disabled={updateStatusMutation.isPending}
            >
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RoommateManagement;

