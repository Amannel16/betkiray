import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { NotificationsProvider } from "@/hooks/useNotifications";
import Index from "./pages/Index";
import Rooms from "./pages/Rooms";
import RoomDetail from "./pages/RoomDetail";
import Auth from "./pages/Auth";
import Favorites from "./pages/Favorites";
import AdminDashboard from "./pages/AdminDashboard";
import OwnerDashboard from "./pages/OwnerDashboard";
import Notifications from "./pages/Notifications";
import NotificationSettings from "./pages/NotificationSettings";
import Profile from "./pages/Profile";
import Messages from "./pages/Messages";
import NotFound from "./pages/NotFound";
import RoommateHomePage from "./pages/roommates/RoommateHomePage";
import FindRoommatePage from "./pages/roommates/FindRoommatePage";
import RoommateDetailPage from "./pages/roommates/RoommateDetailPage";
import CreateRoommateListingPage from "./pages/roommates/CreateRoommateListingPage";
import MyRoommateDashboardPage from "./pages/roommates/MyRoommateDashboardPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache aggressively: fewer duplicate requests per user at high concurrency.
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <NotificationsProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/rooms/:id" element={<RoomDetail />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/owner" element={<OwnerDashboard />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings/notifications" element={<NotificationSettings />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/messages/:id" element={<Messages />} />
            {/* Roommate Finder & Rent Sharing Routes */}
            <Route path="/roommates" element={<RoommateHomePage />} />
            <Route path="/roommates/browse" element={<FindRoommatePage />} />
            <Route path="/roommates/new" element={<CreateRoommateListingPage />} />
            <Route path="/roommates/my" element={<MyRoommateDashboardPage />} />
            <Route path="/roommates/:id" element={<RoommateDetailPage />} />
            <Route path="/roommates/:id/edit" element={<CreateRoommateListingPage />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        </NotificationsProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
