import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/layout/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Home, Plus, List, AlertTriangle, CalendarDays, Rocket } from "lucide-react";
import RoomForm from "@/components/owner/RoomForm";
import OwnerRoomList from "@/components/owner/OwnerRoomList";
import ViewingRequests from "@/components/owner/ViewingRequests";
import BoostManager from "@/components/owner/BoostManager";

interface RoomWithImages {
  id: string;
  title: string;
  short_description: string;
  description: string;
  size: number;
  rooms_count: number;
  bathrooms: number;
  price: number;
  city: string;
  area: string;
  facilities: string[];
  status: 'pending' | 'approved' | 'rejected';
  is_available: boolean;
  created_at: string;
  images: { id: string; url: string; description: string | null; display_order: number }[];
}

const OwnerDashboard = () => {
  const { user, isOwner, isAdmin, isApproved, isLoading, profile } = useAuth();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomWithImages | null>(null);
  const [activeTab, setActiveTab] = useState("rooms");

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/auth");
    } else if (!isLoading && !isOwner && !isAdmin) {
      navigate("/");
    }
  }, [isLoading, isOwner, isAdmin, user, navigate]);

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

  if (!isOwner && !isAdmin) {
    return null;
  }

  const handleAddRoom = () => {
    setEditingRoom(null);
    setShowForm(true);
  };

  const handleEditRoom = (room: RoomWithImages) => {
    setEditingRoom(room);
    setShowForm(true);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingRoom(null);
    // Force refresh by changing tab
    setActiveTab("refresh");
    setTimeout(() => setActiveTab("rooms"), 0);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingRoom(null);
  };

  // Show pending approval message for non-admin owners
  if (!isAdmin && !isApproved) {
    return (
      <div className="min-h-screen bg-muted">
        <Header />
        <main className="container py-8">
          <Card className="max-w-lg mx-auto">
            <CardContent className="p-8 text-center">
              <AlertTriangle className="w-16 h-16 mx-auto text-yellow-500 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Account Pending Approval</h2>
              <p className="text-muted-foreground">
                Your account is currently pending approval. Once an admin approves your account, 
                you'll be able to create and manage room listings.
              </p>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted">
      <Header />

      <main className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              {isAdmin ? "Room Management" : "Owner Dashboard"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isAdmin 
                ? "Manage all room listings on the platform" 
                : "Manage your room listings and track their status"}
            </p>
          </div>
          {!showForm && (
            <Button onClick={handleAddRoom} className="gap-2">
              <Plus className="w-4 h-4" />
              Add New Room
            </Button>
          )}
        </div>

        {showForm ? (
          <div className="max-w-3xl mx-auto">
            <h2 className="text-xl font-semibold mb-6">
              {editingRoom ? "Edit Room" : "Add New Room"}
            </h2>
            <RoomForm
              onSuccess={handleFormSuccess}
              onCancel={handleFormCancel}
              initialData={editingRoom ? {
                id: editingRoom.id,
                title: editingRoom.title,
                description: editingRoom.description,
                short_description: editingRoom.short_description,
                size: editingRoom.size,
                rooms_count: editingRoom.rooms_count,
                bathrooms: editingRoom.bathrooms,
                price: editingRoom.price,
                city: editingRoom.city,
                area: editingRoom.area,
                facilities: editingRoom.facilities,
                images: editingRoom.images
              } : undefined}
            />
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="bg-card border border-border">
              <TabsTrigger value="rooms" className="gap-2">
                <List className="w-4 h-4" />
                My Rooms
              </TabsTrigger>
              <TabsTrigger value="viewings" className="gap-2">
                <CalendarDays className="w-4 h-4" />
                Viewing Requests
              </TabsTrigger>
              <TabsTrigger value="boosts" className="gap-2">
                <Rocket className="w-4 h-4" />
                Boosts
              </TabsTrigger>
            </TabsList>

            <TabsContent value="rooms">
              <OwnerRoomList onEdit={handleEditRoom} />
            </TabsContent>

            <TabsContent value="viewings">
              <ViewingRequests />
            </TabsContent>

            <TabsContent value="boosts">
              <BoostManager />
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
};

export default OwnerDashboard;
