import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Gift, Award, Bell, Settings } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface ReferralData {
  total: number;
  converted: number;
}

interface RewardItem {
  id: string;
  rewardType: string;
  amount: number;
  reason?: string;
}

interface RewardsResponse {
  totalBoostDays: number;
  rewards: RewardItem[];
}

const Profile = () => {
  const { user, profile, role, isLoading } = useAuth();
  const [copied, setCopied] = useState(false);
  const [referralStats, setReferralStats] = useState<ReferralData>({ total: 0, converted: 0 });
  const [totalBoostDays, setTotalBoostDays] = useState(0);
  const [rewards, setRewards] = useState<RewardItem[]>([]);

  useEffect(() => {
    if (!user) return;

    let isMounted = true;
    Promise.all([
      api.get<ReferralData>("/users/me/referrals"),
      api.get<RewardsResponse>("/users/me/rewards"),
    ])
      .then(([refRes, rewardRes]) => {
        if (!isMounted) return;
        if (refRes.success && refRes.data) {
          setReferralStats({
            total: refRes.data.total ?? 0,
            converted: refRes.data.converted ?? 0,
          });
        }
        if (rewardRes.success && rewardRes.data) {
          setTotalBoostDays(rewardRes.data.totalBoostDays ?? 0);
          setRewards(rewardRes.data.rewards ?? []);
        }
      })
      .catch((err) => console.error("Failed to fetch profile stats:", err));

    return () => {
      isMounted = false;
    };
  }, [user]);

  if (!isLoading && !user) return <Navigate to="/auth" replace />;
  if (!profile) return null;

  const referralCode = profile.referralCode || (profile as unknown as { referral_code?: string }).referral_code || "";
  const referralLink = `${window.location.origin}/auth?mode=register&ref=${referralCode}`;
  const hasBadge = rewards.some((r) => r.rewardType === "top_contributor_badge");

  const copy = async () => {
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast({ title: "Copied!", description: "Referral link copied to clipboard." });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pb-20 md:pb-0">
        <div className="container py-8 max-w-3xl space-y-6">
          {/* Profile header */}
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <h1 className="font-display text-2xl font-bold">{profile.name}</h1>
                <p className="text-muted-foreground text-sm">{profile.email}</p>
                <div className="flex gap-2 mt-3 flex-wrap">
                  <Badge variant="secondary" className="capitalize">{role}</Badge>
                  <Badge
                    variant={profile.status === "approved" ? "default" : "secondary"}
                    className="capitalize"
                  >
                    {profile.status}
                  </Badge>
                  {hasBadge && (
                    <Badge className="bg-brand-orange text-brand-ink hover:bg-brand-orange-hover">
                      <Award className="w-3 h-3 mr-1" /> Top Contributor
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Link to="/notifications">
                  <Button variant="outline" size="sm"><Bell className="w-4 h-4 mr-1" /> Notifications</Button>
                </Link>
                <Link to="/settings/notifications">
                  <Button variant="outline" size="sm"><Settings className="w-4 h-4 mr-1" /> Settings</Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Referral Program */}
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center gap-2 mb-2">
              <Gift className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold">Referral Program</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Share your link. When someone you referred is approved, you both earn{" "}
              <strong>7 days of free listing boost</strong>.
            </p>

            <div className="bg-muted rounded-lg p-3 flex items-center gap-2 flex-wrap">
              <code className="text-sm flex-1 min-w-0 truncate">{referralLink}</code>
              <Button size="sm" onClick={copy}>
                {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4">
              <Stat label="Your code" value={referralCode || "—"} />
              <Stat label="Referred" value={referralStats.total.toString()} />
              <Stat label="Converted" value={referralStats.converted.toString()} />
            </div>
          </div>

          {/* Rewards */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" /> Your Rewards
            </h2>
            {totalBoostDays === 0 && !hasBadge ? (
              <p className="text-sm text-muted-foreground">
                No rewards yet. Refer friends to earn free boost credit.
              </p>
            ) : (
              <div className="space-y-2">
                {totalBoostDays > 0 && (
                  <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg">
                    <span className="text-sm">Free listing boost credit</span>
                    <Badge>{totalBoostDays} days</Badge>
                  </div>
                )}
                {hasBadge && (
                  <div className="flex items-center justify-between p-3 bg-brand-orange-light text-brand-ink rounded-lg">
                    <span className="text-sm">Top Contributor badge</span>
                    <Award className="w-4 h-4 text-brand-dark" />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
      <MobileNav />
    </div>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="bg-muted rounded-lg p-3 text-center">
    <div className="text-2xl font-bold text-foreground">{value}</div>
    <div className="text-xs text-muted-foreground">{label}</div>
  </div>
);

export default Profile;
