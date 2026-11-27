import React, { useState } from "react";
import { Sparkles, CheckCircle2, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { CompatibilityScore } from "../types";
import { useTranslation } from "react-i18next";

interface CompatibilityIndicatorProps {
  scoreData?: CompatibilityScore | null;
  scoreOnly?: boolean;
  className?: string;
}

export const CompatibilityIndicator: React.FC<CompatibilityIndicatorProps> = ({
  scoreData,
  scoreOnly = false,
  className = "",
}) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  if (!scoreData) {
    return null;
  }

  const { score, level, breakdown, matchReasons, mismatchReasons } = scoreData;

  const getBadgeColor = () => {
    switch (level) {
      case "HIGH":
        return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
      case "MODERATE":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20";
      case "LOW":
      default:
        return "bg-rose-500/10 text-rose-600 border-rose-500/20";
    }
  };

  const getProgressColor = () => {
    if (score >= 75) return "bg-emerald-500";
    if (score >= 50) return "bg-amber-500";
    return "bg-rose-500";
  };

  if (scoreOnly) {
    return (
      <Badge variant="outline" className={`gap-1 font-semibold text-xs py-0.5 px-2 ${getBadgeColor()} ${className}`}>
        <Sparkles className="w-3 h-3" />
        <span>{score}% {t("roommates.match", "Match")}</span>
      </Badge>
    );
  }

  return (
    <div className={`rounded-xl border border-border bg-card p-4 space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h5 className="text-sm font-semibold text-foreground">
              {t("roommates.compatibility.title", "Roommate Compatibility Breakdown")}
            </h5>
            <p className="text-xs text-muted-foreground">
              {t("roommates.compatibility.algorithmNote", "Calculated transparently based on budget, lifestyle & preferences.")}
            </p>
          </div>
        </div>

        <Badge variant="outline" className={`font-bold text-sm px-2.5 py-1 ${getBadgeColor()}`}>
          {score}% • {level}
        </Badge>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-medium">
          <span className="text-muted-foreground">{t("roommates.compatibility.overallScore", "Overall Compatibility")}</span>
          <span className="font-semibold text-foreground">{score}%</span>
        </div>
        <Progress value={score} className="h-2" />
      </div>

      {/* Breakdown sliders */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs">
        <div className="bg-muted/50 p-2 rounded-lg">
          <span className="text-[11px] text-muted-foreground block">{t("roommates.compatibility.budget", "Budget")}</span>
          <span className="font-bold text-foreground">{breakdown.budget}/25</span>
        </div>
        <div className="bg-muted/50 p-2 rounded-lg">
          <span className="text-[11px] text-muted-foreground block">{t("roommates.compatibility.location", "Location")}</span>
          <span className="font-bold text-foreground">{breakdown.location}/25</span>
        </div>
        <div className="bg-muted/50 p-2 rounded-lg">
          <span className="text-[11px] text-muted-foreground block">{t("roommates.compatibility.lifestyle", "Lifestyle")}</span>
          <span className="font-bold text-foreground">{breakdown.lifestyle}/20</span>
        </div>
        <div className="bg-muted/50 p-2 rounded-lg">
          <span className="text-[11px] text-muted-foreground block">{t("roommates.compatibility.timeline", "Timeline")}</span>
          <span className="font-bold text-foreground">{breakdown.timeline}/15</span>
        </div>
      </div>

      {/* Explanatory Reasons */}
      <div className="pt-2 border-t border-border/60">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setExpanded(!expanded)}
          className="w-full text-xs text-muted-foreground hover:text-foreground justify-between h-8 px-2"
        >
          <span>
            {matchReasons.length} {t("roommates.compatibility.matchingPoints", "matching points")}
            {mismatchReasons.length > 0 && ` • ${mismatchReasons.length} ${t("roommates.compatibility.differences", "differences")}`}
          </span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </Button>

        {expanded && (
          <div className="space-y-2 pt-2 text-xs">
            {matchReasons.map((reason, idx) => (
              <div key={idx} className="flex items-start gap-1.5 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <span>{reason}</span>
              </div>
            ))}

            {mismatchReasons.map((mismatch, idx) => (
              <div key={idx} className="flex items-start gap-1.5 text-amber-700 dark:text-amber-400">
                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <span>{mismatch}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

