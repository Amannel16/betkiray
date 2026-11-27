import React from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, PlusCircle, Edit3 } from "lucide-react";
import { useTranslation } from "react-i18next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import { RoommateListingForm } from "@/features/roommates/components/RoommateListingForm";
import { roommatesApi } from "@/features/roommates/services/roommatesApi";
import { useAuth } from "@/hooks/useAuth";

const CreateRoommateListingPage: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const { user } = useAuth();

  const { data: initialData, isLoading } = useQuery({
    queryKey: ["roommate-listing-edit", id],
    queryFn: () => roommatesApi.getListingById(id!),
    enabled: isEdit,
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 pb-24 md:pb-12">
        <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 max-w-4xl space-y-6">
          <div className="flex items-center gap-2">
            <Link
              to="/roommates"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t("roommates.form.back", "Back to Roommates")}</span>
            </Link>
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-primary">
              {isEdit ? <Edit3 className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
              <span>{isEdit ? t("roommates.form.updateListing", "Update Listing") : t("roommates.form.marketplace", "Roommate Marketplace")}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground mt-1">
              {isEdit ? t("roommates.form.editTitle", "Edit Roommate Listing") : t("roommates.form.createTitle", "Create a Roommate Listing")}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              {isEdit
                ? t("roommates.form.editSubtitle", "Update your rent share, dates, or preferences.")
                : t("roommates.form.createSubtitle", "Post your shared space or introduce yourself to find compatible roommates in Ethiopia.")}
            </p>
          </div>

          {isEdit && isLoading ? (
            <div className="h-96 rounded-2xl bg-muted/50 animate-pulse" />
          ) : (
            <RoommateListingForm initialData={initialData} isEdit={isEdit} />
          )}
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
};

export default CreateRoommateListingPage;

