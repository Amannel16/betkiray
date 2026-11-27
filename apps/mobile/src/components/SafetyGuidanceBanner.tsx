import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { designSystem } from "../theme/designSystem";
import { useTranslation } from "react-i18next";

export const SafetyGuidanceBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { t } = useTranslation();

  if (compact) {
    return (
      <View style={styles.compactBanner}>
        <MaterialCommunityIcons name="shield-check" size={16} color={colors.warning} />
        <Text style={styles.compactText} numberOfLines={2}>
          <Text style={{ fontWeight: "700" }}>{t("roommates.safety.tipTitle", "Safety Tip: ")}</Text>
          {t("roommates.safety.compactTip", "Always visit rooms in daylight and verify identity before paying deposits.")}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.banner}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="shield-check" size={22} color={colors.primary} />
        <Text style={styles.title}>{t("roommates.safety.title", "YegnaBet Roommate Safety Guidelines")}</Text>
      </View>

      <Text style={styles.body}>
        {t("roommates.safety.description", "Finding a roommate is exciting, but safety always comes first:")}
      </Text>

      <View style={styles.list}>
        <View style={styles.listItem}>
          <MaterialCommunityIcons name="check" size={14} color={colors.success} />
          <Text style={styles.listText}>{t("roommates.safety.rule1", "Meet in a public café before deciding to move in.")}</Text>
        </View>
        <View style={styles.listItem}>
          <MaterialCommunityIcons name="check" size={14} color={colors.success} />
          <Text style={styles.listText}>{t("roommates.safety.rule2", "Inspect water, power, and security features in person.")}</Text>
        </View>
        <View style={styles.listItem}>
          <MaterialCommunityIcons name="check" size={14} color={colors.success} />
          <Text style={styles.listText}>{t("roommates.safety.rule3", "Sign an explicit written rent-share agreement.")}</Text>
        </View>
        <View style={styles.listItem}>
          <MaterialCommunityIcons name="alert" size={14} color={colors.warning} />
          <Text style={styles.listText}>{t("roommates.safety.rule4", "Never wire advance deposits without verifying Kebele ID.")}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  compactBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.warningLight,
    padding: 10,
    borderRadius: designSystem.borderRadius.md,
    borderWidth: 1,
    borderColor: "rgba(224, 166, 47, 0.3)",
  },
  compactText: {
    flex: 1,
    fontSize: 11,
    color: "#855800",
    lineHeight: 16,
  },
  banner: {
    backgroundColor: colors.card,
    padding: designSystem.spacing.md,
    borderRadius: designSystem.borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
    ...designSystem.shadows.sm,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    ...designSystem.typography.bodyBold,
    color: colors.text,
  },
  body: {
    ...designSystem.typography.caption,
    lineHeight: 18,
  },
  list: {
    gap: 6,
    paddingTop: 4,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  listText: {
    fontSize: 11,
    color: colors.text,
    flex: 1,
  },
});
