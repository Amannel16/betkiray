import React from "react";
import { Link } from "react-router-dom";
import { Users, ArrowRight, PlusCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

export const RoommatesBanner: React.FC = () => {
  const { t } = useTranslation();

  return (
    <section className="py-8 bg-muted/40 border-y border-border">
      <div className="container">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-background border border-primary/20 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-semibold">
              <Users className="w-3.5 h-3.5" />
              <span>{t("roommates.banner.badge", "Roommate Finder & Rent Sharing")}</span>
            </div>
            <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              {t("roommates.banner.title", "Cut Your Living Costs — Find a Compatible Roommate")}
            </h3>
            <p className="text-sm md:text-base text-muted-foreground">
              {t("roommates.banner.subtitle", "Offer a spare room in your apartment or find someone to share the rent with. Complete with transparent ETB split calculations and lifestyle matching.")}
            </p>
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground justify-center md:justify-start pt-1">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> {t("roommates.banner.verifiedTenants", "Verified Tenants")}
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> {t("roommates.banner.transparentSplits", "Transparent ETB Splits")}
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> {t("roommates.banner.majorCities", "Addis Ababa & Major Cities")}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Link to="/roommates/browse" className="w-full sm:w-auto">
              <Button size="lg" className="w-full gap-2 shadow-sm font-semibold">
                <Users className="w-4 h-4" />
                {t("roommates.banner.findRoommate", "Find a Roommate")}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/roommates/new" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full gap-2 font-semibold bg-background hover:bg-muted">
                <PlusCircle className="w-4 h-4 text-primary" />
                {t("roommates.banner.postRoommate", "Post Roommate Need")}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RoommatesBanner;
