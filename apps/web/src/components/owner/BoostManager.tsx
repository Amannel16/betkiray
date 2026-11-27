import { useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Rocket, Sparkles } from "lucide-react";

interface RoomRow {
  id: string;
  title: string;
  status: string;
  isFeatured?: boolean | null;
  is_featured?: boolean | null;
  boostExpiresAt?: string | null;
  boost_expires_at?: string | null;
}

interface CreditRow {
  id: string;
  amount: number;
  rewardType?: string;
  reason: string | null;
  createdAt?: string;
}

interface RewardsResponse {
  totalBoostDays: number;
  rewards: CreditRow[];
}

const BoostManager = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [rooms, setRooms] = useState<RoomRow[]>([]);
  const [credits, setCredits] = useState<CreditRow[]>([]);
  const [totalBoostDays, setTotalBoostDays] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const [roomsRes, rewardsRes] = await Promise.all([
        api.get<RoomRow[]>("/rooms/owner/me"),
        api.get<RewardsResponse>("/users/me/rewards"),
      ]);

      if (roomsRes.success && roomsRes.data) {
        setRooms(roomsRes.data);
      }
      if (rewardsRes.success && rewardsRes.data) {
        setTotalBoostDays(rewardsRes.data.totalBoostDays ?? 0);
        setCredits(rewardsRes.data.rewards ?? []);
      }
    } catch (err) {
      console.error("Failed to load boost data:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const isActive = (r: RoomRow) => {
    const exp = r.boostExpiresAt || r.boost_expires_at;
    return !!exp && new Date(exp) > new Date();
  };

  const boost = async (room: RoomRow) => {
    const credit = credits[0];
    if (!credit) {
      toast({ title: "No boost credits", description: "Invite friends to earn free boost days." });
      return;
    }

    try {
      const res = await api.post("/boosts/apply-credit", {
        roomId: room.id,
        creditId: credit.id,
      });

      if (!res.success) {
        throw new Error(res.message || "Failed to apply boost");
      }

      toast({
        title: "Listing boosted! 🚀",
        description: `${room.title} is now boosted with ${credit.amount} free days.`,
      });
      load();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Boost failed";
      toast({ title: "Boost failed", description: msg, variant: "destructive" });
    }
  };

  if (loading) return <Skeleton className="h-48 w-full" />;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            Boost credits
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{totalBoostDays} days</div>
          <p className="text-sm text-muted-foreground">
            Earn 7 free boost days for every friend who joins with your referral link.
          </p>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {rooms.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              You have no listings to boost yet.
            </CardContent>
          </Card>
        )}
        {rooms.map((r) => {
          const exp = r.boostExpiresAt || r.boost_expires_at;
          const active = isActive(r);
          return (
            <Card key={r.id}>
              <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-3">
                <div className="flex-1">
                  <div className="font-semibold">{r.title}</div>
                  <div className="text-sm text-muted-foreground">
                    {active && exp
                      ? `Featured until ${new Date(exp).toLocaleDateString()}`
                      : "Not boosted"}
                  </div>
                </div>
                {active && <Badge className="bg-primary text-primary-foreground">Featured</Badge>}
                <Button
                  size="sm"
                  className="gap-2"
                  disabled={credits.length === 0 || r.status !== "approved"}
                  onClick={() => boost(r)}
                >
                  <Rocket className="w-4 h-4" />
                  {r.status !== "approved" ? "Awaiting approval" : `Boost ${credits[0]?.amount ?? 0} days`}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default BoostManager;
