import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";

interface Props {
  roomId: string;
  ownerId: string;
}

const MessageOwnerButton = ({ roomId, ownerId }: Props) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const start = async () => {
    if (!user) return navigate("/auth");
    if (user.id === ownerId) {
      toast({ title: "This is your own listing" });
      return;
    }
    setLoading(true);

    try {
      const res = await api.post<{ id: string }>("/conversations", { roomId });
      if (!res.success || !res.data) {
        throw new Error(res.message || "Failed to start conversation");
      }
      navigate(`/messages/${res.data.id}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not start chat";
      toast({ title: "Could not start chat", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant="outline" size="lg" className="w-full gap-2" data-event="contact_owner" onClick={start} disabled={loading}>
      <MessageSquare className="w-4 h-4" />
      {loading ? "Opening chat..." : "Message owner"}
    </Button>
  );
};

export default MessageOwnerButton;
