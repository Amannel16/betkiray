import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { designSystem } from "../theme/designSystem";
import { RoommateAccommodationType } from "../lib/roommates";
import { useTranslation } from "react-i18next";

const ETHIOPIAN_CITIES = ["Addis Ababa", "Hawassa", "Adama", "Bahir Dar", "Mekelle", "Dire Dawa"];
const ADDIS_SUBCITIES = ["Bole", "Yeka", "Kirkos", "Arada", "Lideta", "Nifas Silk", "Gullele"];

export interface FilterOptions {
  city?: string;
  subcity?: string;
  maxPrice?: number;
  accommodationType?: RoommateAccommodationType;
  gender?: string;
  hasPrivateBathroom?: boolean;
  hasWifi?: boolean;
  isFurnished?: boolean;
  sortBy?: string;
}

interface RoommateFilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: FilterOptions;
  onApply: (newFilters: FilterOptions) => void;
  onReset: () => void;
}

export const RoommateFilterModal: React.FC<RoommateFilterModalProps> = ({
  visible,
  onClose,
  filters,
  onApply,
  onReset,
}) => {
  const { t } = useTranslation();
  const [city, setCity] = useState(filters.city || "");
  const [subcity, setSubcity] = useState(filters.subcity || "");
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice ? String(filters.maxPrice) : "");
  const [accommodationType, setAccommodationType] = useState<RoommateAccommodationType | undefined>(
    filters.accommodationType
  );
  const [gender, setGender] = useState(filters.gender || "Any");
  const [hasPrivateBathroom, setHasPrivateBathroom] = useState(!!filters.hasPrivateBathroom);
  const [hasWifi, setHasWifi] = useState(!!filters.hasWifi);
  const [isFurnished, setIsFurnished] = useState(!!filters.isFurnished);
  const [sortBy, setSortBy] = useState(filters.sortBy || "newest");

  const handleApply = () => {
    onApply({
      city: city || undefined,
      subcity: subcity || undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      accommodationType,
      gender: gender === "Any" ? undefined : gender,
      hasPrivateBathroom,
      hasWifi,
      isFurnished,
      sortBy,
    });
    onClose();
  };

  const handleReset = () => {
    setCity("");
    setSubcity("");
    setMaxPrice("");
    setAccommodationType(undefined);
    setGender("Any");
    setHasPrivateBathroom(false);
    setHasWifi(false);
    setIsFurnished(false);
    setSortBy("newest");
    onReset();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>{t("roommates.filters.modalTitle", "Filter Roommate Listings")}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <MaterialCommunityIcons name="close" size={20} color={colors.muted} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scroll}>
            {/* City Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{t("roommates.filters.city", "City")}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                {ETHIOPIAN_CITIES.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.chip, city === c && styles.chipActive]}
                    onPress={() => setCity(city === c ? "" : c)}
                  >
                    <Text style={[styles.chipText, city === c && styles.chipTextActive]}>
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Subcity Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{t("roommates.filters.subcity", "Subcity / Zone")}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                {ADDIS_SUBCITIES.map((sc) => (
                  <TouchableOpacity
                    key={sc}
                    style={[styles.chip, subcity === sc && styles.chipActive]}
                    onPress={() => setSubcity(subcity === sc ? "" : sc)}
                  >
                    <Text style={[styles.chipText, subcity === sc && styles.chipTextActive]}>
                      {sc}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Max Budget */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{t("roommates.filters.maxBudget", "Max Monthly Share (ETB)")}</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 10000"
                  keyboardType="numeric"
                  value={maxPrice}
                  onChangeText={setMaxPrice}
                />
                <Text style={styles.unit}>ETB</Text>
              </View>
            </View>

            {/* Gender Preference */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{t("roommates.filters.gender", "Gender Preference")}</Text>
              <View style={styles.chipRow}>
                {["Any", "Female", "Male"].map((g) => (
                  <TouchableOpacity
                    key={g}
                    style={[styles.chip, gender === g && styles.chipActive]}
                    onPress={() => setGender(g)}
                  >
                    <Text style={[styles.chipText, gender === g && styles.chipTextActive]}>
                      {g}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Amenities Toggles */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{t("roommates.filters.amenities", "Amenities & Features")}</Text>
              <View style={styles.checkboxGroup}>
                <TouchableOpacity
                  style={styles.checkboxRow}
                  onPress={() => setHasPrivateBathroom(!hasPrivateBathroom)}
                >
                  <MaterialCommunityIcons
                    name={hasPrivateBathroom ? "checkbox-marked" : "checkbox-blank-outline"}
                    size={20}
                    color={hasPrivateBathroom ? colors.primary : colors.muted}
                  />
                  <Text style={styles.checkboxLabel}>{t("roommates.filters.privateBath", "Private Bathroom")}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.checkboxRow}
                  onPress={() => setHasWifi(!hasWifi)}
                >
                  <MaterialCommunityIcons
                    name={hasWifi ? "checkbox-marked" : "checkbox-blank-outline"}
                    size={20}
                    color={hasWifi ? colors.primary : colors.muted}
                  />
                  <Text style={styles.checkboxLabel}>{t("roommates.filters.wifi", "Wifi Included")}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.checkboxRow}
                  onPress={() => setIsFurnished(!isFurnished)}
                >
                  <MaterialCommunityIcons
                    name={isFurnished ? "checkbox-marked" : "checkbox-blank-outline"}
                    size={20}
                    color={isFurnished ? colors.primary : colors.muted}
                  />
                  <Text style={styles.checkboxLabel}>{t("roommates.filters.furnished", "Furnished Room")}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Sort Order */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{t("roommates.filters.sortBy", "Sort By")}</Text>
              <View style={styles.chipRow}>
                {[
                  { id: "newest", label: t("roommates.sort.newest", "Newest") },
                  { id: "price_asc", label: t("roommates.sort.priceAsc", "Price: Low to High") },
                  { id: "price_desc", label: t("roommates.sort.priceDesc", "Price: High to Low") },
                ].map((s) => (
                  <TouchableOpacity
                    key={s.id}
                    style={[styles.chip, sortBy === s.id && styles.chipActive]}
                    onPress={() => setSortBy(s.id)}
                  >
                    <Text style={[styles.chipText, sortBy === s.id && styles.chipTextActive]}>
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
              <Text style={styles.resetText}>{t("common.reset", "Reset All")}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
              <Text style={styles.applyText}>{t("roommates.filters.applyFilters", "Apply Filters")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "85%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: designSystem.spacing.lg,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  title: {
    ...designSystem.typography.h3,
  },
  closeBtn: {
    padding: 4,
  },
  scroll: {
    padding: designSystem.spacing.lg,
    gap: 16,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  chipScroll: {
    flexDirection: "row",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: designSystem.borderRadius.full,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 6,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text,
  },
  chipTextActive: {
    color: colors.white,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: designSystem.borderRadius.md,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: 13,
    color: colors.text,
  },
  unit: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.muted,
  },
  checkboxGroup: {
    gap: 10,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkboxLabel: {
    fontSize: 13,
    color: colors.text,
    fontWeight: "500",
  },
  footer: {
    flexDirection: "row",
    padding: designSystem.spacing.md,
    borderTopWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  resetBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: designSystem.borderRadius.md,
    backgroundColor: colors.bg,
  },
  resetText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.muted,
  },
  applyBtn: {
    flex: 2,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: designSystem.borderRadius.md,
    backgroundColor: colors.primary,
  },
  applyText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
  },
});
