import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Flag } from "lucide-react";

const REASONS = [
  "Scam or fraud",
  "Listing is no longer available",
  "Wrong or misleading information",
  "Inappropriate photos or content",
  "Duplicate listing",
  "Other",
];

const ReportListingDialog = ({ roomId }: { roomId: string }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!user) return navigate("/auth");
    if (!reason) {
      toast({ title: "Choose a reason", variant: "destructive" });
      return;
    }
    setSaving(true);

    try {
      const res = await api.post("/reports", {
        roomId,
        reason,
        details: details || null,
      });

      if (!res.success) {
        throw new Error(res.message || "Failed to submit report");
      }

      toast({ title: "Report submitted", description: "Our team will review this listing." });
      setOpen(false);
      setReason("");
      setDetails("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not submit report";
      toast({ title: "Could not submit report", description: msg, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="w-full gap-2 text-muted-foreground">
          <Flag className="w-4 h-4" />
          Report this listing
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report listing</DialogTitle>
          <DialogDescription>Tell us what's wrong with this listing.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Reason</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger>
                <SelectValue placeholder="Select a reason" />
              </SelectTrigger>
              <SelectContent>
                {REASONS.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="rp-details">Details (optional)</Label>
            <Textarea
              id="rp-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Add any extra context"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="destructive" onClick={submit} disabled={saving}>
            {saving ? "Submitting..." : "Submit report"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReportListingDialog;
