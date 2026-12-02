import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  Search,
  PlusCircle,
  Sparkles,
  ShieldCheck,
  Calculator,
  ArrowRight,
  Home,
  CheckCircle2,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import { Button } from "@/components/ui/button";
import { roommatesApi } from "@/features/roommates/services/roommatesApi";
import { RoommateListingCard } from "@/features/roommates/components/RoommateListingCard";
import { RentSharingCalculator } from "@/features/roommates/components/RentSharingCalculator";
import { SafetyGuidanceBanner } from "@/features/roommates/components/SafetyGuidanceBanner";
import { useTranslation } from "react-i18next";

const RoommateHomePage: React.FC = () => {
  const { t } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ["featured-roommates"],
    queryFn: () => roommatesApi.searchListings({ limit: 6, sortBy: "newest" }),
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 pb-20 md:pb-0">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-background to-background py-16 sm:py-24 border-b border-border/40">
          <div className="container mx-auto px-4 sm:px-6 max-w-6xl relative z-10 text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">
              <Users className="w-4 h-4" />
              <span>{t("roommates.hero.tagline", "Betkiray Roommate Finder & Rent Sharing")}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-foreground tracking-tight max-w-4xl mx-auto leading-tight">
              {t("roommates.hero.title", "Find Your Ideal Roommate & Split Rent Fairly in Ethiopia")}
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              {t(
                "roommates.hero.subtitle",
                "Whether you have a spare bedroom or need a place to stay, connect with verified students and professionals in Addis Ababa and beyond. Cut your living costs with fair, transparent rent sharing."
              )}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link to="/roommates/browse">
                <Button size="lg" className="w-full sm:w-auto font-bold gap-2 shadow-md">
                  <Search className="w-4 h-4" />
                  {t("roommates.hero.browseBtn", "Browse Roommate Listings")}
                </Button>
              </Link>

              <Link to="/roommates/new">
                <Button size="lg" variant="outline" className="w-full sm:w-auto font-semibold gap-2">
                  <PlusCircle className="w-4 h-4 text-primary" />
                  {t("roommates.hero.createBtn", "List Room / Find Roommate")}
                </Button>
              </Link>

              <Link to="/roommates/my">
                <Button size="lg" variant="ghost" className="w-full sm:w-auto text-xs text-muted-foreground">
                  {t("roommates.hero.dashboardBtn", "My Roommate Hub")}
                </Button>
              </Link>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-10 border-t border-border/40 max-w-3xl mx-auto text-center">
              <div>
                <div className="text-2xl font-extrabold text-foreground">50%</div>
                <div className="text-xs text-muted-foreground">{t("roommates.metrics.avgSaved", "Average Rent Saved")}</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-primary">100%</div>
                <div className="text-xs text-muted-foreground">{t("roommates.metrics.transparentSplits", "Transparent Splits")}</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-foreground">10+</div>
                <div className="text-xs text-muted-foreground">{t("roommates.metrics.compatibilityPoints", "Lifestyle Compatibility Points")}</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-foreground">ETB</div>
                <div className="text-xs text-muted-foreground">{t("roommates.metrics.localFinancials", "Local Birr Financials")}</div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Listings Section */}
        <section className="container mx-auto px-4 sm:px-6 py-12 sm:py-16 max-w-6xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                {t("roommates.featured.badge", "Fresh Opportunities")}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mt-1">
                {t("roommates.featured.title", "Latest Roommate Listings")}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                {t("roommates.featured.subtitle", "Explore newly posted shared rooms and people looking for co-living in Ethiopia.")}
              </p>
            </div>

            <Link to="/roommates/browse">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs font-medium">
                <span>{t("common.viewAll", "View All Listings")}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-80 rounded-2xl bg-muted/60 animate-pulse border border-border" />
              ))}
            </div>
          ) : data?.listings && data.listings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.listings.map((listing) => (
                <RoommateListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 rounded-2xl border border-dashed border-border p-6 bg-card">
              <Users className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm font-semibold text-foreground">{t("roommates.home.noListings", "No listings published yet.")}</p>
              <p className="text-xs text-muted-foreground mt-1">{t("roommates.home.noListingsSub", "Be the first to post a shared room or roommate search!")}</p>
              <Link to="/roommates/new" className="inline-block mt-4">
                <Button size="sm">{t("roommates.home.createFirst", "Create First Listing")}</Button>
              </Link>
            </div>
          )}
        </section>

        {/* How It Works Section */}
        <section className="bg-muted/30 py-16 border-y border-border/40">
          <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                {t("roommates.howItWorks.tagline", "Simple & Transparent")}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mt-1">
                {t("roommates.howItWorks.title", "How Rent-Sharing Works on Betkiray")}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                {t("roommates.howItWorks.subtitle", "Designed specifically for Ethiopian tenants, university students, and working professionals.")}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-card p-6 rounded-2xl border border-border space-y-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">
                  1
                </div>
                <h3 className="font-bold text-base text-foreground">{t("roommates.howItWorks.step1Title", "Explore or Publish")}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {t("roommates.howItWorks.step1Desc", "Post a room you want to share with someone, or create a profile seeking roommates in your desired subcity with your budget.")}
                </p>
              </div>

              <div className="bg-card p-6 rounded-2xl border border-border space-y-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">
                  2
                </div>
                <h3 className="font-bold text-base text-foreground">{t("roommates.howItWorks.step2Title", "Match Compatibility")}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {t("roommates.howItWorks.step2Desc", "Our transparent algorithm checks budget fit, move-in timelines, cleanliness habits, and sleep schedules to show exact match reasons.")}
                </p>
              </div>

              <div className="bg-card p-6 rounded-2xl border border-border space-y-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">
                  3
                </div>
                <h3 className="font-bold text-base text-foreground">{t("roommates.howItWorks.step3Title", "Connect & Split Fairly")}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {t("roommates.howItWorks.step3Desc", "Send applications with personalized notes, chat in-app, review rent & utility calculators, and securely reserve your spot.")}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Calculator Section */}
        <section className="container mx-auto px-4 sm:px-6 py-16 max-w-4xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
              {t("roommates.home.calcTitle", "Calculate Your Rent Sharing")}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              {t("roommates.home.calcSub", "Estimate fair monthly contributions including utilities and security deposits.")}
            </p>
          </div>
          <RentSharingCalculator />
        </section>

        {/* Safety & Trust Guidance */}
        <section className="container mx-auto px-4 sm:px-6 pb-16 max-w-4xl">
          <SafetyGuidanceBanner />
        </section>
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
};

export default RoommateHomePage;

