import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Users, Home, Clock, CheckCircle, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface StatsCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  description?: string;
  trend?: number;
}

const StatsCard = ({ title, value, icon, description, trend }: StatsCardProps) => (
  <div className="bg-card rounded-xl border border-border p-6 shadow-soft">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="text-3xl font-bold text-foreground mt-2">{value}</p>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
      </div>
      <div className="p-3 rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
    </div>
    {trend !== undefined && (
      <div className="flex items-center gap-1 mt-4 text-sm">
        <TrendingUp className="w-4 h-4 text-green-500" />
        <span className="text-green-500 font-medium">+{trend}%</span>
        <span className="text-muted-foreground">this month</span>
      </div>
    )}
  </div>
);

interface AdminStatsResponse {
  userStats: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  roomStats: {
    total: number;
    pending: number;
    approved: number;
    available: number;
  };
}

const AdminStats = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const res = await api.get<AdminStatsResponse>("/admin/stats");
      if (!res.success || !res.data) {
        throw new Error(res.message || "Failed to load admin stats");
      }
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-36 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-foreground">Platform Overview</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Users"
          value={stats?.userStats.total || 0}
          icon={<Users className="w-6 h-6" />}
          description="Registered accounts"
        />
        <StatsCard
          title="Pending Users"
          value={stats?.userStats.pending || 0}
          icon={<Clock className="w-6 h-6" />}
          description="Awaiting approval"
        />
        <StatsCard
          title="Total Rooms"
          value={stats?.roomStats.total || 0}
          icon={<Home className="w-6 h-6" />}
          description="All listings"
        />
        <StatsCard
          title="Available Rooms"
          value={stats?.roomStats.available || 0}
          icon={<CheckCircle className="w-6 h-6" />}
          description="Live listings"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Breakdown */}
        <div className="bg-card rounded-xl border border-border p-6 shadow-soft">
          <h3 className="font-semibold text-foreground mb-4">User Status Breakdown</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <span className="text-sm text-muted-foreground">Pending</span>
              </div>
              <span className="font-medium">{stats?.userStats.pending || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-success" />
                <span className="text-sm text-muted-foreground">Approved</span>
              </div>
              <span className="font-medium">{stats?.userStats.approved || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-destructive" />
                <span className="text-sm text-muted-foreground">Rejected</span>
              </div>
              <span className="font-medium">{stats?.userStats.rejected || 0}</span>
            </div>
          </div>
        </div>

        {/* Room Breakdown */}
        <div className="bg-card rounded-xl border border-border p-6 shadow-soft">
          <h3 className="font-semibold text-foreground mb-4">Room Status Breakdown</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <span className="text-sm text-muted-foreground">Pending Review</span>
              </div>
              <span className="font-medium">{stats?.roomStats.pending || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-success" />
                <span className="text-sm text-muted-foreground">Approved</span>
              </div>
              <span className="font-medium">{stats?.roomStats.approved || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-brand-blue" />
                <span className="text-sm text-muted-foreground">Available</span>
              </div>
              <span className="font-medium">{stats?.roomStats.available || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminStats;
