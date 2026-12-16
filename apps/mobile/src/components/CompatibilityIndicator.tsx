import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { designSystem } from "../theme/designSystem";
import { useTranslation } from "react-i18next";

export interface CompatibilityData {
  score: number;
  level: "HIGH" | "MODERATE" | "LOW";
  breakdown: {
    budget: number;
    location: number;
    timeline: number;
    occupancy: number;
    lifestyle: number;
  };
  matchReasons: string[];
  mismatchReasons: string[];
}

interface CompatibilityIndicatorProps {
  data?: CompatibilityData | null;
}

export const CompatibilityIndicator: React.FC<CompatibilityIndicatorProps> = ({ data }) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  if (!data) return null;

  const { score, level, breakdown, matchReasons, mismatchReasons } = data;

  const getBadgeBg = () => {
    if (level === "HIGH") return colors.successLight;
    if (level === "MODERATE") return colors.warningLight;
    return colors.dangerLight;
  };

  const getBadgeColor = () => {
    if (level === "HIGH") return colors.success;
    if (level === "MODERATE") return colors.warning;
    return colors.danger;
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <MaterialCommunityIcons name="star-circle" size={20} color={colors.accent} />
          <View>
            <Text style={styles.title}>{t("roommates.compatibility.title", "Compatibility Breakdown")}</Text>
            <Text style={styles.subtitle}>{t("roommates.compatibility.algorithmNote", "Calculated from lifestyle & budget")}</Text>
          </View>
        </View>

        <View style={[styles.badge, { backgroundColor: getBadgeBg() }]}>
          <Text style={[styles.badgeText, { color: getBadgeColor() }]}>
            {score}% • {level}
          </Text>
        </View>
      </View>

      {/* Breakdown chips */}
      <View style={styles.chipsRow}>
        <View style={styles.chip}>
          <Text style={styles.chipLabel}>{t("roommates.compatibility.budget", "Budget")}</Text>
          <Text style={styles.chipVal}>{breakdown.budget}/25</Text>
        </View>
        <View style={styles.chip}>
          <Text style={styles.chipLabel}>{t("roommates.compatibility.location", "Location")}</Text>
          <Text style={styles.chipVal}>{breakdown.location}/25</Text>
        </View>
        <View style={styles.chip}>
          <Text style={styles.chipLabel}>{t("roommates.compatibility.lifestyle", "Lifestyle")}</Text>
          <Text style={styles.chipVal}>{breakdown.lifestyle}/20</Text>
        </View>
        <View style={styles.chip}>
          <Text style={styles.chipLabel}>{t("roommates.compatibility.timeline", "Timeline")}</Text>
          <Text style={styles.chipVal}>{breakdown.timeline}/15</Text>
        </View>
      </View>

      {/* Expand/Collapse Reasons */}
      <TouchableOpacity
        style={styles.expandBtn}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <Text style={styles.expandText}>
          {matchReasons.length} {t("roommates.compatibility.matchingPoints", "matching points")}
          {mismatchReasons.length > 0 ? ` • ${mismatchReasons.length} warnings` : ""}
        </Text>
        <MaterialCommunityIcons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={18}
          color={colors.muted}
        />
      </TouchableOpacity>

      {expanded && (
        <View style={styles.reasonsList}>
          {matchReasons.map((reason, idx) => (
            <View key={idx} style={styles.reasonRow}>
              <MaterialCommunityIcons name="check-circle" size={14} color={colors.success} />
              <Text style={styles.reasonText}>{reason}</Text>
            </View>
          ))}

          {mismatchReasons.map((warn, idx) => (
            <View key={idx} style={styles.reasonRow}>
              <MaterialCommunityIcons name="alert-circle" size={14} color={colors.warning} />
              <Text style={[styles.reasonText, { color: colors.warningText }]}>{warn}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: designSystem.borderRadius.lg,
    padding: designSystem.spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...designSystem.shadows.sm,
    gap: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    ...designSystem.typography.bodyBold,
  },
  subtitle: {
    ...designSystem.typography.caption,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: designSystem.borderRadius.sm,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "800",
  },
  chipsRow: {
    flexDirection: "row",
    gap: 6,
  },
  chip: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: 6,
    borderRadius: designSystem.borderRadius.sm,
    alignItems: "center",
  },
  chipLabel: {
    fontSize: 10,
    color: colors.muted,
  },
  chipVal: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.text,
    marginTop: 2,
  },
  expandBtn: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  expandText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.muted,
  },
  reasonsList: {
    gap: 6,
    paddingTop: 4,
  },
  reasonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  reasonText: {
    fontSize: 12,
    color: colors.text,
    flex: 1,
  },
});
