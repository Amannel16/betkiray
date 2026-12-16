import SeoEditor from "@/components/admin/SeoEditor";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/layout/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LayoutDashboard, Users, Home, Gift, Flag } from "lucide-react";
import AdminStats from "@/components/admin/AdminStats";
import UserManagement from "@/components/admin/UserManagement";
import RoomManagement from "@/components/admin/RoomManagement";
import ReferralStats from "@/components/admin/ReferralStats";
import ReportManagement from "@/components/admin/ReportManagement";
import RoommateManagement from "@/components/admin/RoommateManagement";
import { Skeleton } from "@/components/ui/skeleton";

const AdminDashboard = () => {
  const { isAdmin, isLoading, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/auth");
    } else if (!isLoading && !isAdmin) {
      navigate("/");
    }
  }, [isLoading, isAdmin, user, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted">
        <Header />
        <main className="container py-8">
          <Skeleton className="h-10 w-48 mb-8" />
          <Skeleton className="h-64 w-full" />
        </main>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-muted">
      <Header />
      
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-primary">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage users, room listings, and platform settings
          </p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-sidebar text-sidebar-foreground border border-sidebar-border flex-wrap h-auto">
            <TabsTrigger value="overview" className="gap-2 data-[state=active]:bg-brand-orange-light data-[state=active]:text-brand-ink">
              <LayoutDashboard className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2 data-[state=active]:bg-brand-orange-light data-[state=active]:text-brand-ink">
              <Users className="w-4 h-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="rooms" className="gap-2 data-[state=active]:bg-brand-orange-light data-[state=active]:text-brand-ink">
              <Home className="w-4 h-4" />
              Rooms
            </TabsTrigger>
            <TabsTrigger value="roommates" className="gap-2 data-[state=active]:bg-brand-orange-light data-[state=active]:text-brand-ink">
              <Users className="w-4 h-4" />
              Roommates
            </TabsTrigger>
            <TabsTrigger value="referrals" className="gap-2 data-[state=active]:bg-brand-orange-light data-[state=active]:text-brand-ink">
              <Gift className="w-4 h-4" />
              Referrals
            </TabsTrigger>
            <TabsTrigger value="reports" className="gap-2 data-[state=active]:bg-brand-orange-light data-[state=active]:text-brand-ink">
              <Flag className="w-4 h-4" />
              Reports
            </TabsTrigger>
          <TabsTrigger className="data-[state=active]:bg-brand-orange-light data-[state=active]:text-brand-ink" value="seo">SEO</TabsTrigger></TabsList>
          <TabsContent value="seo"><SeoEditor /></TabsContent>

          <TabsContent value="overview">
            <AdminStats />
          </TabsContent>

          <TabsContent value="users">
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-foreground">User Management</h2>
                <p className="text-sm text-muted-foreground">
                  Review and approve user registrations
                </p>
              </div>
              <UserManagement />
            </div>
          </TabsContent>

          <TabsContent value="rooms">
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Room Management</h2>
                <p className="text-sm text-muted-foreground">
                  Review and approve room listings
                </p>
              </div>
              <RoomManagement />
            </div>
          </TabsContent>

          <TabsContent value="roommates">
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Roommate Listings Moderation</h2>
                <p className="text-sm text-muted-foreground">
                  Review and moderate roommate listings and shared spaces
                </p>
              </div>
              <RoommateManagement />
            </div>
          </TabsContent>

          <TabsContent value="referrals">
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Referral Program</h2>
                <p className="text-sm text-muted-foreground">
                  Track referrals, conversions, and rewards issued
                </p>
              </div>
              <ReferralStats />
            </div>
          </TabsContent>

          <TabsContent value="reports">
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Reported Listings</h2>
                <p className="text-sm text-muted-foreground">
                  Review listings flagged by users and take action
                </p>
              </div>
              <ReportManagement />
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
