import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  Building2,
  FileText,
  Heart,
  PlusCircle,
  Inbox,
  Send,
  Trash2,
  Edit,
  ExternalLink,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { roommatesApi } from "@/features/roommates/services/roommatesApi";
import { ApplicationCard } from "@/features/roommates/components/ApplicationCard";
import { RoommateListingCard } from "@/features/roommates/components/RoommateListingCard";
import { RoommateListing, RoommateApplication, RoommateListingStatus } from "@/features/roommates/types";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

const MyRoommateDashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const { user, isLoading: isAuthLoading } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("my-listings");

  // Queries
  const { data: myListings, isLoading: isListingsLoading } = useQuery({
    queryKey: ["my-roommate-listings"],
    queryFn: () => roommatesApi.getMyListings(),
    enabled: !!user,
  });

  const { data: myApplications, isLoading: isAppsLoading } = useQuery({
    queryKey: ["my-roommate-applications"],
    queryFn: () => roommatesApi.getMyApplications(),
    enabled: !!user,
  });

  const { data: savedListings, isLoading: isSavedLoading } = useQuery({
    queryKey: ["my-saved-roommates"],
    queryFn: () => roommatesApi.getSavedListings(),
    enabled: !!user,
  });

  // Delete listing handler
  const handleDeleteListing = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;
    try {
      await roommatesApi.deleteListing(id);
      toast.success("Listing deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["my-roommate-listings"] });
    } catch {
      toast.error("Failed to delete listing");
    }
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-12 max-w-5xl">
          <div className="h-96 rounded-2xl bg-muted/50 animate-pulse" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-16 text-center max-w-md">
          <Users className="w-12 h-12 text-primary mx-auto mb-3" />
          <h2 className="text-xl font-bold">{t("roommates.dashboard.signInRequired", "Sign In Required")}</h2>
          <p className="text-xs text-muted-foreground mt-1">
            {t("roommates.dashboard.signInPrompt", "Please log in to manage your roommate listings, applications, and saved places.")}
          </p>
          <Link to="/auth" className="inline-block mt-4">
            <Button size="sm">{t("roommates.dashboard.goToLogin", "Go to Login")}</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 pb-20 md:pb-12">
        <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 max-w-6xl space-y-6">
          {/* Dashboard Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                <Users className="w-4 h-4" />
                <span>{t("roommates.dashboard.management", "Personal Roommate Management")}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground mt-0.5">
                {t("roommates.dashboard.dashboardTitle", "Roommate Dashboard")}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                {t("roommates.dashboard.dashboardSubtitle", "Manage your listings, review applicant requests, and track your sent applications.")}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link to="/roommates/new">
                <Button size="sm" className="font-semibold text-xs gap-1.5 shadow-sm">
                  <PlusCircle className="w-4 h-4" />
                  {t("roommates.dashboard.postNew", "Post New Room")}
                </Button>
              </Link>
            </div>
          </div>

          {/* Navigation Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-6">
            <TabsList className="grid grid-cols-3 max-w-xl">
              <TabsTrigger value="my-listings" className="text-xs sm:text-sm gap-1.5">
                <Building2 className="w-4 h-4" />
                <span>{t("roommates.dashboard.myListings", "My Listings")} ({myListings?.length || 0})</span>
              </TabsTrigger>
              <TabsTrigger value="my-applications" className="text-xs sm:text-sm gap-1.5">
                <Send className="w-4 h-4" />
                <span>{t("roommates.dashboard.myApplications", "My Applications")} ({myApplications?.length || 0})</span>
              </TabsTrigger>
              <TabsTrigger value="saved" className="text-xs sm:text-sm gap-1.5">
                <Heart className="w-4 h-4" />
                <span>{t("roommates.dashboard.saved", "Saved")} ({savedListings?.length || 0})</span>
              </TabsTrigger>
            </TabsList>

            {/* Tab 1: My Listings */}
            <TabsContent value="my-listings" className="space-y-4">
              {isListingsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2].map((n) => (
                    <div key={n} className="h-44 rounded-2xl bg-muted/50 animate-pulse border border-border" />
                  ))}
                </div>
              ) : myListings && myListings.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myListings.map((listing) => (
                    <Card key={listing.id} className="border-border rounded-2xl overflow-hidden hover:border-primary/40 transition-colors">
                      <CardContent className="p-4 sm:p-5 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-1.5 mb-1">
                              <Badge
                                variant={
                                  listing.status === RoommateListingStatus.APPROVED
                                    ? "default"
                                    : listing.status === RoommateListingStatus.PENDING
                                    ? "secondary"
                                    : "destructive"
                                }
                                className="text-[10px] font-semibold"
                              >
                                {listing.status}
                              </Badge>
                              <span className="text-[11px] text-muted-foreground">
                                {listing.city}
                              </span>
                            </div>
                            <Link to={`/roommates/${listing.id}`}>
                              <h3 className="font-bold text-sm sm:text-base text-foreground hover:text-primary transition-colors line-clamp-1">
                                {listing.title}
                              </h3>
                            </Link>
                          </div>

                          <div className="text-right">
                            <span className="font-extrabold text-foreground text-sm sm:text-base">
                              {listing.monthlyContribution.toLocaleString()} ETB
                            </span>
                            <span className="text-[10px] text-muted-foreground block">{t("roommates.stats.perMonth", "/ month")}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-center text-xs bg-muted/30 p-2.5 rounded-xl border border-border/40">
                          <div>
                            <span className="text-[10px] text-muted-foreground block">{t("roommates.stats.occupancy", "Occupancy")}</span>
                            <span className="font-bold text-foreground">
                              {listing.occupantsCurrent}/{listing.occupantsTotal}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-muted-foreground block">{t("roommates.stats.applications", "Applications")}</span>
                            <span className="font-bold text-foreground">
                              {listing._count?.applications || 0}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-muted-foreground block">{t("roommates.stats.savedBy", "Saved By")}</span>
                            <span className="font-bold text-foreground">
                              {listing._count?.savedBy || 0}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-border/60">
                          <Link to={`/roommates/${listing.id}`}>
                            <Button variant="ghost" size="sm" className="text-xs h-8 gap-1">
                              <ExternalLink className="w-3.5 h-3.5" />
                              {t("roommates.detail.viewPublic", "View Public")}
                            </Button>
                          </Link>

                          <div className="flex items-center gap-1">
                            <Link to={`/roommates/${listing.id}/edit`}>
                              <Button variant="outline" size="sm" className="text-xs h-8 gap-1">
                                <Edit className="w-3.5 h-3.5" />
                                {t("common.edit", "Edit")}
                              </Button>
                            </Link>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteListing(listing.id)}
                              className="text-xs h-8 text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 rounded-2xl border border-dashed border-border bg-card p-8">
                  <Building2 className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                  <h3 className="font-bold text-base text-foreground">{t("roommates.dashboard.noListings", "You haven't posted any roommate listings yet")}</h3>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                    {t("roommates.dashboard.noListingsSubtitle", "Publish your spare room or profile to start connecting with compatible roommates.")}
                  </p>
                  <Link to="/roommates/new" className="inline-block mt-4">
                    <Button size="sm">{t("roommates.dashboard.postNew", "Create Roommate Listing")}</Button>
                  </Link>
                </div>
              )}
            </TabsContent>

            {/* Tab 2: My Applications */}
            <TabsContent value="my-applications" className="space-y-4">
              {isAppsLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((n) => (
                    <div key={n} className="h-36 rounded-2xl bg-muted/50 animate-pulse border border-border" />
                  ))}
                </div>
              ) : myApplications && myApplications.length > 0 ? (
                <div className="space-y-3">
                  {myApplications.map((app) => (
                    <ApplicationCard
                      key={app.id}
                      application={app}
                      isHostView={false}
                      onWithdraw={(id) => {
                        queryClient.invalidateQueries({ queryKey: ["my-roommate-applications"] });
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 rounded-2xl border border-dashed border-border bg-card p-8">
                  <Send className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                  <h3 className="font-bold text-base text-foreground">{t("roommates.dashboard.noApplications", "No applications sent yet")}</h3>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                    {t("roommates.dashboard.noApplicationsSubtitle", "Browse open roommate listings and apply to connect with hosts.")}
                  </p>
                  <Link to="/roommates/browse" className="inline-block mt-4">
                    <Button size="sm">{t("roommates.browse.browseBtn", "Browse Listings")}</Button>
                  </Link>
                </div>
              )}
            </TabsContent>

            {/* Tab 3: Saved Listings */}
            <TabsContent value="saved" className="space-y-4">
              {isSavedLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2].map((n) => (
                    <div key={n} className="h-72 rounded-2xl bg-muted/50 animate-pulse border border-border" />
                  ))}
                </div>
              ) : savedListings && savedListings.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedListings.map((listing) => (
                    <RoommateListingCard
                      key={listing.id}
                      listing={listing}
                      onSaveToggle={() => {
                        queryClient.invalidateQueries({ queryKey: ["my-saved-roommates"] });
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 rounded-2xl border border-dashed border-border bg-card p-8">
                  <Heart className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                  <h3 className="font-bold text-base text-foreground">{t("roommates.dashboard.noSaved", "No saved roommate listings")}</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t("roommates.dashboard.noSavedSubtitle", "Bookmark roommate listings you want to revisit later.")}
                  </p>
                  <Link to="/roommates/browse" className="inline-block mt-4">
                    <Button size="sm">{t("roommates.browse.browseBtn", "Explore Listings")}</Button>
                  </Link>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
};

export default MyRoommateDashboardPage;

