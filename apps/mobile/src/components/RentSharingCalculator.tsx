import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { designSystem } from "../theme/designSystem";
import { useTranslation } from "react-i18next";

interface RentSharingCalculatorProps {
  initialTotalRent?: number;
  initialOccupants?: number;
  initialUtilities?: number;
  initialDeposit?: number;
  utilitiesIncluded?: boolean;
}

export const RentSharingCalculator: React.FC<RentSharingCalculatorProps> = ({
  initialTotalRent = 12000,
  initialOccupants = 2,
  initialUtilities = 1000,
  initialDeposit = 12000,
  utilitiesIncluded = false,
}) => {
  const { t } = useTranslation();
  const [totalRent, setTotalRent] = useState(String(initialTotalRent));
  const [roommates, setRoommates] = useState(initialOccupants);
  const [utilities, setUtilities] = useState(String(utilitiesIncluded ? 0 : initialUtilities));
  const [deposit, setDeposit] = useState(String(initialDeposit));
  const [splitMethod, setSplitMethod] = useState<"EQUAL" | "MASTER_STANDARD">("EQUAL");

  const rentNum = Math.max(0, Number(totalRent) || 0);
  const utilNum = utilitiesIncluded ? 0 : Math.max(0, Number(utilities) || 0);
  const depNum = Math.max(0, Number(deposit) || 0);
  const count = Math.max(1, roommates);

  const equalRent = Math.round(rentNum / count);
  const equalUtil = Math.round(utilNum / count);
  const equalDep = Math.round(depNum / count);
  const equalTotal = equalRent + equalUtil;

  const masterRent = Math.round(rentNum * 0.58);
  const standardRent = count > 1 ? Math.round((rentNum - masterRent) / (count - 1)) : masterRent;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="calculator" size={20} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{t("roommates.calculator.title", "Rent & Expense Sharing Calculator")}</Text>
          <Text style={styles.subtitle}>{t("roommates.calculator.subtitle", "Transparent cost breakdown in Birr (ETB)")}</Text>
        </View>
      </View>

      {/* Split Method Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabBtn, splitMethod === "EQUAL" && styles.tabBtnActive]}
          onPress={() => setSplitMethod("EQUAL")}
        >
          <Text style={[styles.tabText, splitMethod === "EQUAL" && styles.tabTextActive]}>
            {t("roommates.calculator.equalSplit", "Equal Split")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, splitMethod === "MASTER_STANDARD" && styles.tabBtnActive]}
          onPress={() => setSplitMethod("MASTER_STANDARD")}
        >
          <Text style={[styles.tabText, splitMethod === "MASTER_STANDARD" && styles.tabTextActive]}>
            {t("roommates.calculator.roomSizeSplit", "Master vs Standard")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Inputs */}
      <View style={styles.inputsGrid}>
        <View style={styles.field}>
          <Text style={styles.label}>{t("roommates.calculator.totalRent", "Total Monthly Rent")}</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              value={totalRent}
              onChangeText={setTotalRent}
              keyboardType="numeric"
            />
            <Text style={styles.inputUnit}>ETB</Text>
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>{t("roommates.calculator.roommatesCount", "People Sharing")}: {roommates}</Text>
          <View style={styles.counterRow}>
            {[2, 3, 4, 5].map((num) => (
              <TouchableOpacity
                key={num}
                style={[styles.counterBtn, roommates === num && styles.counterBtnActive]}
                onPress={() => setRoommates(num)}
              >
                <Text style={[styles.counterBtnText, roommates === num && styles.counterBtnTextActive]}>
                  {num}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>{t("roommates.calculator.utilitiesEstimate", "Est. Monthly Utilities")}</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              value={utilities}
              onChangeText={setUtilities}
              keyboardType="numeric"
            />
            <Text style={styles.inputUnit}>ETB</Text>
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>{t("roommates.calculator.deposit", "Total Security Deposit")}</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              value={deposit}
              onChangeText={setDeposit}
              keyboardType="numeric"
            />
            <Text style={styles.inputUnit}>ETB</Text>
          </View>
        </View>
      </View>

      {/* Result Display */}
      {splitMethod === "EQUAL" ? (
        <View style={styles.resultBox}>
          <Text style={styles.resultLabel}>{t("roommates.calculator.yourShare", "YOUR MONTHLY SHARE").toUpperCase()}</Text>
          <Text style={styles.resultAmount}>
            {equalTotal.toLocaleString()} <Text style={styles.resultUnit}>ETB / {t("roommates.monthShort", "mo")}</Text>
          </Text>

          <View style={styles.miniStatsRow}>
            <View style={styles.miniStat}>
              <Text style={styles.miniStatLabel}>{t("roommates.rent", "Rent")}</Text>
              <Text style={styles.miniStatVal}>{equalRent.toLocaleString()} ETB</Text>
            </View>
            <View style={styles.miniStat}>
              <Text style={styles.miniStatLabel}>{t("roommates.bills", "Bills")}</Text>
              <Text style={styles.miniStatVal}>{equalUtil.toLocaleString()} ETB</Text>
            </View>
            <View style={styles.miniStat}>
              <Text style={styles.miniStatLabel}>{t("roommates.depositShare", "Deposit")}</Text>
              <Text style={styles.miniStatVal}>{equalDep.toLocaleString()} ETB</Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.roomDiffRow}>
          <View style={styles.roomBoxPrimary}>
            <Text style={styles.roomBoxTitle}>{t("roommates.calculator.masterRoom", "Master Bedroom")}</Text>
            <Text style={styles.roomBoxPrice}>
              {(masterRent + equalUtil).toLocaleString()} ETB
            </Text>
            <Text style={styles.roomBoxDesc}>{t("roommates.calculator.masterRoomDesc", "Private bath / ~58%")}</Text>
          </View>

          <View style={styles.roomBox}>
            <Text style={styles.roomBoxTitle}>{t("roommates.calculator.standardRoom", "Standard Room")}</Text>
            <Text style={styles.roomBoxPrice}>
              {(standardRent + equalUtil).toLocaleString()} ETB
            </Text>
            <Text style={styles.roomBoxDesc}>{t("roommates.calculator.standardRoomDesc", "Shared bath / ~42%")}</Text>
          </View>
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
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    borderColor: colors.border,
    paddingBottom: 8,
  },
  title: {
    ...designSystem.typography.bodyBold,
  },
  subtitle: {
    ...designSystem.typography.caption,
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: colors.bg,
    borderRadius: designSystem.borderRadius.md,
    padding: 3,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 6,
    alignItems: "center",
    borderRadius: designSystem.borderRadius.sm,
  },
  tabBtnActive: {
    backgroundColor: colors.card,
    ...designSystem.shadows.sm,
  },
  tabText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.muted,
  },
  tabTextActive: {
    color: colors.text,
  },
  inputsGrid: {
    gap: 10,
  },
  field: {
    gap: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.muted,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: designSystem.borderRadius.sm,
    paddingHorizontal: 10,
  },
  input: {
    flex: 1,
    height: 36,
    fontSize: 13,
    color: colors.text,
  },
  inputUnit: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.muted,
  },
  counterRow: {
    flexDirection: "row",
    gap: 8,
  },
  counterBtn: {
    flex: 1,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: designSystem.borderRadius.sm,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  counterBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  counterBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
  },
  counterBtnTextActive: {
    color: "#fff",
  },
  resultBox: {
    backgroundColor: colors.primaryLight,
    padding: designSystem.spacing.md,
    borderRadius: designSystem.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  resultLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.primaryDark,
    letterSpacing: 0.5,
  },
  resultAmount: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    marginVertical: 4,
  },
  resultUnit: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
  },
  miniStatsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: "rgba(217, 102, 61, 0.2)",
  },
  miniStat: {
    flex: 1,
    backgroundColor: colors.card,
    padding: 6,
    borderRadius: designSystem.borderRadius.sm,
    alignItems: "center",
  },
  miniStatLabel: {
    fontSize: 9,
    color: colors.muted,
  },
  miniStatVal: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.text,
  },
  roomDiffRow: {
    flexDirection: "row",
    gap: 8,
  },
  roomBoxPrimary: {
    flex: 1,
    backgroundColor: colors.primaryLight,
    padding: 10,
    borderRadius: designSystem.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  roomBox: {
    flex: 1,
    backgroundColor: colors.card,
    padding: 10,
    borderRadius: designSystem.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roomBoxTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primaryDark,
  },
  roomBoxPrice: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
    marginTop: 2,
  },
  roomBoxDesc: {
    fontSize: 9,
    color: colors.muted,
    marginTop: 2,
  },
});
