import { lazy, Suspense } from "react";
import { Discovery, PublicPage, Listing } from "./Discovery";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { NotificationsProvider } from "@/hooks/useNotifications";
import Index from "./pages/Index";
const Rooms = lazy(() => import("./pages/Rooms"));
const RoomDetail = lazy(() => import("./pages/RoomDetail"));
const Auth = lazy(() => import("./pages/Auth"));
const Favorites = lazy(() => import("./pages/Favorites"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const OwnerDashboard = lazy(() => import("./pages/OwnerDashboard"));
const Notifications = lazy(() => import("./pages/Notifications"));
const NotificationSettings = lazy(() => import("./pages/NotificationSettings"));
const Profile = lazy(() => import("./pages/Profile"));
const Messages = lazy(() => import("./pages/Messages"));
import NotFound from "./pages/NotFound";
const RoommateHomePage = lazy(() => import("./pages/roommates/RoommateHomePage"));
const FindRoommatePage = lazy(() => import("./pages/roommates/FindRoommatePage"));
const RoommateDetailPage = lazy(() => import("./pages/roommates/RoommateDetailPage"));
const CreateRoommateListingPage = lazy(() => import("./pages/roommates/CreateRoommateListingPage"));
const MyRoommateDashboardPage = lazy(() => import("./pages/roommates/MyRoommateDashboardPage"));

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
          <Discovery><Suspense fallback={<main className="container py-16" aria-busy="true">Betkiray</main>}><Routes>
            {["am","om","ti","sid"].map(code=><Route key={code} path={"/"+code} element={<Index />} />)}
            {["/rooms/:city/:area","/guides","/guides/:topic","/about","/contact"].map(path=><Route key={path} path={path} element={<PublicPage />} />)}
            <Route path="/" element={<Index />} />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/rooms/:id" element={<Listing><RoomDetail /></Listing>} />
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
            <Route path="/roommates/:id" element={<Listing><RoommateDetailPage /></Listing>} />
            <Route path="/roommates/:id/edit" element={<CreateRoommateListingPage />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes></Suspense></Discovery>
        </BrowserRouter>
        </NotificationsProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
