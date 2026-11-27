import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  MessageSquare,
  ShieldCheck,
  CheckCircle,
  XCircle,
  Clock,
  Ban,
  User,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { RoommateApplication, RoommateApplicationStatus } from "../types";
import { roommatesApi } from "../services/roommatesApi";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

interface ApplicationCardProps {
  application: RoommateApplication;
  isHostView?: boolean;
  onStatusChange?: (updated: RoommateApplication) => void;
  onWithdraw?: (id: string) => void;
}

export const ApplicationCard: React.FC<ApplicationCardProps> = ({
  application,
  isHostView = false,
  onStatusChange,
  onWithdraw,
}) => {
  const { t } = useTranslation();
  const [isAcceptOpen, setIsAcceptOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getStatusBadge = (status: RoommateApplicationStatus) => {
    switch (status) {
      case RoommateApplicationStatus.ACCEPTED:
        return (
          <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 font-semibold gap-1 text-xs">
            <CheckCircle className="w-3.5 h-3.5" />
            {t("roommates.status.accepted", "Accepted")}
          </Badge>
        );
      case RoommateApplicationStatus.REJECTED:
        return (
          <Badge variant="destructive" className="font-semibold gap-1 text-xs">
            <XCircle className="w-3.5 h-3.5" />
            {t("roommates.status.rejected", "Declined")}
          </Badge>
        );
      case RoommateApplicationStatus.WITHDRAWN:
        return (
          <Badge variant="secondary" className="font-semibold gap-1 text-xs">
            <Ban className="w-3.5 h-3.5" />
            {t("roommates.status.withdrawn", "Withdrawn")}
          </Badge>
        );
      case RoommateApplicationStatus.PENDING:
      default:
        return (
          <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 font-semibold gap-1 text-xs">
            <Clock className="w-3.5 h-3.5" />
            {t("roommates.status.pending", "Pending Review")}
          </Badge>
        );
    }
  };

  const handleAccept = async () => {
    try {
      setIsSubmitting(true);
      const updated = await roommatesApi.updateApplicationStatus(application.id, "ACCEPTED");
      toast.success(t("roommates.applicationAcceptedSuccess", "Application accepted! Occupancy slot reserved."));
      setIsAcceptOpen(false);
      onStatusChange?.(updated);
    } catch (err: any) {
      toast.error(err.message || t("common.errorOccurred", "Failed to accept application"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    try {
      setIsSubmitting(true);
      const updated = await roommatesApi.updateApplicationStatus(
        application.id,
        "REJECTED",
        rejectionReason || undefined
      );
      toast.info(t("roommates.applicationDeclinedSuccess", "Application declined."));
      setIsRejectOpen(false);
      onStatusChange?.(updated);
    } catch (err: any) {
      toast.error(err.message || t("common.errorOccurred", "Failed to decline application"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWithdraw = async () => {
    if (!window.confirm("Are you sure you want to withdraw this application?")) return;
    try {
      setIsSubmitting(true);
      await roommatesApi.withdrawApplication(application.id);
      toast.info(t("roommates.applicationWithdrawn", "Application withdrawn successfully"));
      onWithdraw?.(application.id);
    } catch (err: any) {
      toast.error(err.message || "Failed to withdraw");
    } finally {
      setIsSubmitting(false);
    }
  };

  const person = isHostView ? application.applicant : application.listing?.user;

  return (
    <Card className="border-border bg-card rounded-2xl shadow-sm overflow-hidden hover:border-primary/30 transition-colors">
      <CardContent className="p-5 space-y-4">
        {/* Header: Person details and Status badge */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-11 h-11 border border-border">
              <AvatarImage src={person?.avatarUrl || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                {person?.fullName?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-1.5 font-bold text-foreground text-sm sm:text-base">
                <span>{person?.fullName || "User"}</span>
                {person?.verificationStatus === "VERIFIED" && (
                  <ShieldCheck className="w-4 h-4 text-sky-500" />
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {isHostView ? t("roommates.applications.applicant", "Applicant") : `${t("roommates.applications.appliedTo", "Host of:")} ${application.listing?.title}`}
              </div>
            </div>
          </div>

          <div>{getStatusBadge(application.status)}</div>
        </div>

        {/* Listing link if applicant view */}
        {!isHostView && application.listing && (
          <div className="text-xs bg-muted/40 p-2.5 rounded-xl border border-border/60">
            <span className="text-muted-foreground">{t("roommates.applications.appliedTo", "Applied to:")} </span>
            <Link
              to={`/roommates/${application.listing.id}`}
              className="font-semibold text-foreground hover:text-primary transition-colors"
            >
              {application.listing.title} ({application.listing.city})
            </Link>
          </div>
        )}

        {/* Financial and Move-in proposal banner */}
        <div className="grid grid-cols-2 gap-2 text-xs bg-muted/30 p-3 rounded-xl border border-border/40">
          <div>
            <span className="text-muted-foreground block">{t("roommates.applications.proposedShare", "Proposed Monthly Share")}</span>
            <span className="font-extrabold text-foreground text-sm">
              {application.proposedMonthlyBudget.toLocaleString()} ETB
            </span>
          </div>
          <div>
            <span className="text-muted-foreground block">{t("roommates.applications.targetMoveIn", "Target Move-in Date")}</span>
            <span className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              {new Date(application.proposedMoveInDate).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
        </div>

        {/* Introduction message */}
        <div className="space-y-1">
          <span className="text-xs font-semibold text-muted-foreground">{t("roommates.applications.introNote", "Introduction / Note:")}</span>
          <p className="text-xs sm:text-sm text-foreground bg-card p-3 rounded-xl border border-border/60 whitespace-pre-wrap leading-relaxed">
            "{application.introductionMessage}"
          </p>
        </div>

        {/* Contact info revealed if accepted or approved */}
        {application.status === RoommateApplicationStatus.ACCEPTED && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-800 dark:text-emerald-300 space-y-1">
            <div className="font-semibold flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" />
              Direct Contact Details (Application Accepted)
            </div>
            <div className="flex flex-wrap gap-4 pt-1">
              {application.contactPhone && (
                <span>{t("roommates.applications.phone", "Phone:")} <strong>{application.contactPhone}</strong></span>
              )}
              {application.contactEmail && (
                <span>{t("roommates.applications.email", "Email:")} <strong>{application.contactEmail}</strong></span>
              )}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border/60">
          <span className="text-[11px] text-muted-foreground">
            Submitted{" "}
            {new Date(application.createdAt).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </span>

          <div className="flex items-center gap-2">
            {isHostView && application.status === RoommateApplicationStatus.PENDING && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsRejectOpen(true)}
                  disabled={isSubmitting}
                  className="text-xs h-8 text-rose-600 hover:text-rose-700"
                >
                  {t("roommates.applications.decline", "Decline")}
                </Button>
                <Button
                  size="sm"
                  onClick={() => setIsAcceptOpen(true)}
                  disabled={isSubmitting}
                  className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                >
                  {t("roommates.applications.accept", "Accept Roommate")}
                </Button>
              </>
            )}

            {!isHostView && application.status === RoommateApplicationStatus.PENDING && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleWithdraw}
                disabled={isSubmitting}
                className="text-xs h-8 text-muted-foreground hover:text-rose-600"
              >
                {t("roommates.applications.withdraw", "Withdraw")}
              </Button>
            )}

            {person?.id && (
              <Link to={`/messages`}>
                <Button variant="ghost" size="sm" className="text-xs h-8 gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" />
                  {t("roommates.applications.chat", "Chat")}
                </Button>
              </Link>
            )}
          </div>
        </div>
      </CardContent>

      {/* Confirmation Dialog for Accept */}
      <Dialog open={isAcceptOpen} onOpenChange={setIsAcceptOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("roommates.applications.confirmAccept", "Confirm Roommate Acceptance")}</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Accepting <strong>{application.applicant?.fullName}</strong> will reserve 1 occupancy
              spot in your room listing. Their direct contact details will be shared with you to coordinate move-in.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsAcceptOpen(false)}>
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              onClick={handleAccept}
              disabled={isSubmitting}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {t("roommates.applications.confirmAccept", "Confirm Acceptance")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Decline Dialog */}
      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("roommates.applications.decline", "Decline Application")}</DialogTitle>
            <DialogDescription className="text-xs">
              Optionally provide a reason so the applicant understands why they weren't selected (e.g. "Move-in date doesn't match" or "Spot already filled").
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Reason (optional)..."
            rows={3}
            className="text-xs"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRejectOpen(false)}>
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={isSubmitting}
            >
              {t("roommates.applications.decline", "Decline Application")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

