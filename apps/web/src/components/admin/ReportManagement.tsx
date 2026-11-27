import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Flag, Check } from "lucide-react";

interface ReportItem {
  id: string;
  roomId: string;
  reason: string;
  details: string | null;
  status: string;
  createdAt: string;
  room?: {
    id: string;
    title: string;
    status: string;
  } | null;
  reporter?: {
    id: string;
    name: string;
    email: string;
  } | null;
}

interface ReportsResponse {
  items: ReportItem[];
  nextCursor?: string | null;
}

const ReportManagement = () => {
  const { toast } = useToast();
  const [rows, setRows] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await api.get<ReportsResponse>("/reports");
      if (res.success && res.data) {
        setRows(res.data.items ?? []);
      }
    } catch (err: unknown) {
      console.error("Failed to load reports:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const removeListing = async (roomId: string, reportId: string) => {
    try {
      const res = await api.patch(`/admin/rooms/${roomId}/status`, {
        status: "rejected",
        reason: "Violates terms / Reported by user",
      });

      if (!res.success) {
        throw new Error(res.message || "Failed to reject listing");
      }

      await api.patch(`/reports/${reportId}`, {
        status: "resolved",
        adminNotes: "Listing removed by admin",
      });

      toast({ title: "Listing rejected", description: "The listing is no longer public." });
      load();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Action failed";
      toast({ title: "Action failed", description: msg, variant: "destructive" });
    }
  };

  const resolveReport = async (reportId: string) => {
    try {
      const res = await api.patch(`/reports/${reportId}`, {
        status: "resolved",
      });
      if (!res.success) {
        throw new Error(res.message || "Failed to resolve report");
      }
      toast({ title: "Report marked as resolved" });
      load();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Action failed";
      toast({ title: "Action failed", description: msg, variant: "destructive" });
    }
  };

  if (loading) return <Skeleton className="h-48 w-full" />;

  if (rows.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          <Flag className="w-10 h-10 mx-auto mb-3 opacity-50" />
          No reports submitted.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <Card key={r.id}>
          <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-3">
            <div className="flex-1">
              <div className="font-semibold">
                <Link to={`/rooms/${r.roomId}`} className="hover:text-primary">
                  {r.room?.title ?? "Listing"}
                </Link>
              </div>
              <div className="text-sm text-muted-foreground">{r.reason}</div>
              {r.details && <p className="text-sm mt-1">{r.details}</p>}
              <div className="text-xs text-muted-foreground mt-1">
                Reported by {r.reporter?.name ?? "user"} · {new Date(r.createdAt).toLocaleDateString()}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={r.status === "resolved" ? "outline" : "secondary"}>{r.status}</Badge>
              {r.status !== "resolved" && (
                <Button size="sm" variant="outline" onClick={() => resolveReport(r.id)}>
                  <Check className="w-4 h-4 mr-1" /> Resolve
                </Button>
              )}
              {r.room?.status !== "rejected" && (
                <Button size="sm" variant="destructive" onClick={() => removeListing(r.roomId, r.id)}>
                  Reject listing
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ReportManagement;
