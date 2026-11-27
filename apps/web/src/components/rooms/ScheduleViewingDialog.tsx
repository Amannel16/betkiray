import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CalendarDays } from "lucide-react";

const ScheduleViewingDialog = ({ roomId }: { roomId: string }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!user) return navigate("/auth");
    if (!date || !time) {
      toast({ title: "Pick a date and time", variant: "destructive" });
      return;
    }
    setSaving(true);

    try {
      const res = await api.post("/viewing-requests", {
        roomId,
        requestedDate: date,
        requestedTime: time,
        message: message || null,
      });

      if (!res.success) {
        throw new Error(res.message || "Failed to schedule viewing");
      }

      toast({ title: "Viewing requested", description: "The owner will confirm shortly." });
      setOpen(false);
      setDate("");
      setTime("");
      setMessage("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not send request";
      toast({ title: "Could not send request", description: msg, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="lg" className="w-full gap-2">
          <CalendarDays className="w-4 h-4" />
          Schedule a viewing
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Schedule a viewing</DialogTitle>
          <DialogDescription>
            Suggest a date and time. The owner will confirm or propose another slot.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="vr-date">Date</Label>
              <Input id="vr-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="vr-time">Time</Label>
              <Input id="vr-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="vr-msg">Message (optional)</Label>
            <Textarea
              id="vr-msg"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Anything the owner should know?"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={saving}>
            {saving ? "Sending..." : "Send request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ScheduleViewingDialog;
