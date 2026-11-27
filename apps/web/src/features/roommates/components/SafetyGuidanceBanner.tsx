import React from "react";
import { ShieldCheck, AlertCircle, PhoneCall, CheckCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "react-i18next";

export const SafetyGuidanceBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { t } = useTranslation();

  if (compact) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 text-xs bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-800 dark:text-amber-300">
        <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>{t("roommates.safety.tipTitle", "Safety Tip:")}</strong>{" "}
          {t("roommates.safety.compactTip", "Always visit properties in daylight and never wire upfront deposits before signing a written agreement.")}
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-amber-500/10 rounded-lg text-amber-600 shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="space-y-2">
          <h4 className="font-semibold text-sm sm:text-base text-foreground flex items-center gap-2">
            {t("roommates.safety.title", "YegnaBet Roommate Safety & Trust Guidelines")}
          </h4>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {t(
              "roommates.safety.description",
              "Finding a roommate is exciting, but safety always comes first. Protect yourself and your belongings with these golden rules:"
            )}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{t("roommates.safety.rule1", "Meet in a public café before deciding to move in together.")}</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{t("roommates.safety.rule2", "Inspect the room & verify water/power utilities in person.")}</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{t("roommates.safety.rule3", "Sign an explicit written rent-share agreement.")}</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{t("roommates.safety.rule4", "Never transfer deposit money without ID verification.")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

