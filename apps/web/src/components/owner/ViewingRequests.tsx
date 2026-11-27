import { useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarDays, Check, X } from "lucide-react";

interface RequestRow {
  id: string;
  roomId?: string;
  room_id?: string;
  requestedDate?: string;
  requested_date?: string;
  requestedTime?: string;
  requested_time?: string;
  message: string | null;
  status: string;
  createdAt?: string;
  created_at?: string;
  room?: { title: string } | null;
  rooms?: { title: string } | null;
  user?: { name: string; phone: string | null; email: string } | null;
  profiles?: { name: string; phone: string | null; email: string } | null;
}

const statusColor = (s: string) => {
  const norm = s.toLowerCase();
  if (norm === "accepted" || norm === "confirmed") {
    return "bg-green-500/10 text-green-600 border-green-500/20";
  }
  if (norm === "rejected" || norm === "declined" || norm === "cancelled") {
    return "bg-destructive/10 text-destructive border-destructive/20";
  }
  return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20";
};

const ViewingRequests = () => {
  const { toast } = useToast();
  const [rows, setRows] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await api.get<RequestRow[]>("/viewing-requests");
      if (res.success && res.data) {
        setRows(res.data);
      }
    } catch (error) {
      console.error("Failed to load viewing requests:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Realtime subscription for viewing updates
  useEffect(() => {
    const unsub = realtime.subscribe("viewing:updated", () => {
      load();
    });
    return () => {
      unsub();
    };
  }, [load]);

  const setStatus = async (id: string, newStatus: "accepted" | "rejected") => {
    try {
      const res = await api.patch(`/viewing-requests/${id}/status`, {
        status: newStatus,
      });

      if (!res.success) {
        throw new Error(res.message || "Failed to update viewing request status");
      }

      toast({ title: `Request ${newStatus}` });
      load();
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Update failed";
      toast({ title: "Update failed", description: msg, variant: "destructive" });
    }
  };

  if (loading) return <Skeleton className="h-48 w-full" />;

  if (rows.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-50" />
          No viewing requests yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {rows.map((r) => {
        const title = r.room?.title ?? r.rooms?.title ?? "Listing";
        const dateStr = r.requestedDate ?? r.requested_date ?? "";
        const timeStr = r.requestedTime ?? r.requested_time ?? "";
        const person = r.user ?? r.profiles;

        return (
          <Card key={r.id}>
            <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-3">
              <div className="flex-1">
                <div className="font-semibold text-foreground">{title}</div>
                <div className="text-sm text-muted-foreground">
                  {dateStr} at {timeStr}
                </div>
                <div className="text-sm text-muted-foreground">
                  {person?.name ?? "Renter"}
                  {person?.phone ? ` · ${person.phone}` : ""}
                </div>
                {r.message && <p className="text-sm mt-1">{r.message}</p>}
              </div>
              <Badge className={statusColor(r.status)} variant="outline">
                {r.status}
              </Badge>
              {r.status === "pending" && (
                <div className="flex gap-2">
                  <Button size="sm" className="gap-1 bg-green-600 hover:bg-green-700" onClick={() => setStatus(r.id, "accepted")}>
                    <Check className="w-4 h-4" /> Accept
                  </Button>
                  <Button size="sm" variant="outline" className="gap-1 text-destructive hover:bg-destructive/10" onClick={() => setStatus(r.id, "rejected")}>
                    <X className="w-4 h-4" /> Decline
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default ViewingRequests;
