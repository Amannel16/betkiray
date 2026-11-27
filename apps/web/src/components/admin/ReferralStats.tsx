import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Users, TrendingUp, Award } from "lucide-react";

interface TopReferrer {
  referrerId: string;
  name: string;
  email: string;
  total: number;
  converted: number;
}

interface AdminStatsResponse {
  referralStats?: {
    total: number;
    converted: number;
    rewardsIssued: number;
    topReferrers?: TopReferrer[];
  };
}

const ReferralStats = () => {
  const [stats, setStats] = useState({ total: 0, converted: 0, rewardsIssued: 0 });
  const [top, setTop] = useState<TopReferrer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api
      .get<AdminStatsResponse>("/admin/stats")
      .then((res) => {
        if (!isMounted) return;
        if (res.success && res.data?.referralStats) {
          const r = res.data.referralStats;
          setStats({
            total: r.total ?? 0,
            converted: r.converted ?? 0,
            rewardsIssued: r.rewardsIssued ?? 0,
          });
          setTop(r.topReferrers ?? []);
        }
      })
      .catch((err) => console.error("Failed to load referral stats:", err))
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) return <div className="text-center py-8 text-muted-foreground">Loading…</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard icon={<Users className="w-5 h-5" />} label="Total referrals" value={stats.total} />
        <StatCard icon={<TrendingUp className="w-5 h-5" />} label="Conversions" value={stats.converted} />
        <StatCard icon={<Award className="w-5 h-5" />} label="Rewards issued" value={stats.rewardsIssued} />
      </div>

      <div className="bg-card border border-border rounded-xl">
        <div className="p-4 border-b">
          <h3 className="font-semibold">Top referrers</h3>
        </div>
        {top.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground text-center">No referrals yet.</p>
        ) : (
          <ul className="divide-y">
            {top.map((t) => (
              <li key={t.referrerId} className="p-4 flex justify-between items-center">
                <div>
                  <p className="font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.email}</p>
                </div>
                <div className="text-right text-sm">
                  <div><strong>{t.converted}</strong> converted</div>
                  <div className="text-muted-foreground text-xs">{t.total} total</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) => (
  <div className="bg-card border border-border rounded-xl p-4">
    <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
      {icon}
      {label}
    </div>
    <div className="text-3xl font-bold">{value}</div>
  </div>
);

export default ReferralStats;
