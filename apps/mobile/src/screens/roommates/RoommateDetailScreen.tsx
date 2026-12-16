import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
  Share,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { designSystem } from "../../theme/designSystem";
import {
  roommatesMobileApi,
  RoommateListing,
  RoommateListingType,
} from "../../lib/roommates";
import { RentSharingCalculator } from "../../components/RentSharingCalculator";
import { CompatibilityIndicator, CompatibilityData } from "../../components/CompatibilityIndicator";
import { SafetyGuidanceBanner } from "../../components/SafetyGuidanceBanner";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";
import { useTranslation } from "react-i18next";

export const RoommateDetailScreen: React.FC = () => {
  const { t } = useTranslation();
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { id } = route.params;
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [modalVisible, setModalVisible] = useState(false);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [reportReason, setReportReason] = useState("Misleading Information");
  const [reportDetails, setReportDetails] = useState("");
  const [introMessage, setIntroMessage] = useState("");
  const [proposedBudget, setProposedBudget] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const { data: listing, isLoading } = useQuery<RoommateListing | null>({
    queryKey: ["mobile-roommate-detail", id],
    queryFn: () => roommatesMobileApi.getListingById(id),
  });

  // Calculate compatibility
  const { data: compatibility } = useQuery<CompatibilityData>({
    queryKey: ["mobile-roommate-compat", id, user?.id],
    queryFn: async () => {
      const res = await api.post<any>(`/roommates/${id}/compatibility`, {
        budget: listing?.monthlyContribution || 6000,
        city: listing?.city || "Addis Ababa",
      });
      return res.data || res;
    },
    enabled: !!id && !!listing,
  });

  const handleShare = async () => {
    if (!listing) return;
    try {
      await Share.share({
        message: `Check out this roommate listing on Betkiray: ${listing.title} in ${listing.city}!`,
      });
    } catch {
      // ignore
    }
  };

  const handleSaveToggle = async () => {
    if (!user) {
      navigation.navigate("Auth");
      return;
    }
    try {
      if (isSaved) {
        await roommatesMobileApi.unsaveListing(id);
        setIsSaved(false);
      } else {
        await roommatesMobileApi.saveListing(id);
        setIsSaved(true);
      }
    } catch {
      // ignore
    }
  };

  const handleApply = async () => {
    if (!user) {
      Alert.alert("Login Required", "Please sign in to apply for this roommate listing.", [
        { text: "Sign In", onPress: () => navigation.navigate("Auth") },
        { text: "Cancel", style: "cancel" },
      ]);
      return;
    }

    if (!introMessage.trim()) {
      Alert.alert("Introduction Required", "Please write a brief note introducing yourself.");
      return;
    }

    try {
      setIsSubmitting(true);
      await roommatesMobileApi.applyToListing(id, {
        introductionMessage: introMessage,
        proposedMonthlyBudget: Number(proposedBudget) || listing?.monthlyContribution || 5000,
        proposedMoveInDate: listing?.availableFrom || new Date().toISOString(),
      });
      Alert.alert("Success", "Your application has been sent to the host!");
      setModalVisible(false);
      setIntroMessage("");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to submit application");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReport = async () => {
    try {
      await api.post(`/roommates/${id}/report`, {
        reason: reportReason,
        details: reportDetails,
      });
      Alert.alert("Report Received", "Thank you for helping keep Betkiray safe.");
      setReportModalVisible(false);
    } catch {
      Alert.alert("Error", "Failed to submit report");
    }
  };

  if (isLoading || !listing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const isOffering = listing.listingType === RoommateListingType.OFFERING_SHARED_ROOM;
  const isHost = user?.id === listing.userId;
  const spotsLeft = Math.max(0, listing.occupantsTotal - listing.occupantsCurrent);
  const coverImage =
    listing.images && listing.images.length > 0
      ? listing.images[0]
      : "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80";

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Cover Image & Header Overlay */}
        <View style={styles.heroContainer}>
          <Image source={{ uri: coverImage }} style={styles.heroImage} resizeMode="cover" />
          <View style={styles.heroActions}>
            <TouchableOpacity style={styles.circleBtn} onPress={handleShare}>
              <MaterialCommunityIcons name="share-variant" size={20} color={colors.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.circleBtn} onPress={handleSaveToggle}>
              <MaterialCommunityIcons
                name={isSaved ? "heart" : "heart-outline"}
                size={20}
                color={isSaved ? colors.danger : colors.white}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.content}>
          {/* Header Badges */}
          <View style={styles.typeBadgeRow}>
            <View
              style={[
                styles.badge,
                { backgroundColor: isOffering ? colors.primary : colors.success },
              ]}
            >
              <Text style={styles.badgeText}>
                {isOffering ? t("roommates.badge.offering", "Offering Shared Room") : t("roommates.badge.seeking", "Seeking Roommate")}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: colors.bg }]}>
              <Text style={[styles.badgeText, { color: colors.text }]}>
                {listing.accommodationType.replace(/_/g, " ")}
              </Text>
            </View>
          </View>

          <Text style={styles.title}>{listing.title}</Text>

          <View style={styles.locationRow}>
            <MaterialCommunityIcons name="map-marker" size={16} color={colors.primary} />
            <Text style={styles.locationText}>
              {listing.subcity ? `${listing.subcity}, ` : ""}
              {listing.city}
            </Text>
          </View>

          {/* Pricing Card */}
          <View style={styles.priceCard}>
            <View>
              <Text style={styles.priceLabel}>{isOffering ? t("roommates.yourShare", "Monthly Contribution") : t("roommates.budget", "Monthly Budget")}</Text>
              <Text style={styles.priceAmount}>
                {listing.monthlyContribution.toLocaleString()}{" "}
                <Text style={styles.currency}>ETB / {t("roommates.monthShort", "mo")}</Text>
              </Text>
              <Text style={styles.billsText}>
                {listing.utilitiesIncluded ? t("roommates.calculator.utilitiesIncluded", "✓ Utilities Included") : t("roommates.calculator.estBills", "+ Est. bills")}
              </Text>
            </View>

            <View style={styles.priceDivider} />

            <View>
              <Text style={styles.priceLabel}>{t("roommates.calculator.totalRent", "Total Property Rent")}</Text>
              <Text style={styles.subPrice}>
                {listing.totalMonthlyRent.toLocaleString()} ETB
              </Text>
              <Text style={styles.priceLabel}>
                {t("roommates.spotsLeft", "Spots")}: {spotsLeft} / {listing.occupantsTotal}
              </Text>
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("roommates.detail.aboutAccommodation", "About the Space & Expectations")}</Text>
            <Text style={styles.bodyText}>{listing.description}</Text>
          </View>

          {/* Amenities */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("roommates.detail.amenitiesTitle", "Amenities & Features")}</Text>
            <View style={styles.amenitiesGrid}>
              {listing.hasPrivateBathroom && (
                <View style={styles.amenityPill}>
                  <MaterialCommunityIcons name="shower" size={16} color={colors.primary} />
                  <Text style={styles.amenityText}>{t("roommates.amenities.privateBathroom", "Private Bath")}</Text>
                </View>
              )}
              {listing.hasWifi && (
                <View style={styles.amenityPill}>
                  <MaterialCommunityIcons name="wifi" size={16} color={colors.primary} />
                  <Text style={styles.amenityText}>{t("roommates.amenities.wifi", "Wifi")}</Text>
                </View>
              )}
              {listing.isFurnished && (
                <View style={styles.amenityPill}>
                  <MaterialCommunityIcons name="bed" size={16} color={colors.primary} />
                  <Text style={styles.amenityText}>{t("roommates.amenities.furnished", "Furnished")}</Text>
                </View>
              )}
              <View style={styles.amenityPill}>
                <MaterialCommunityIcons name="silverware-fork-knife" size={16} color={colors.primary} />
                <Text style={styles.amenityText}>{t("roommates.amenities.kitchenAccess", "Kitchen Access")}</Text>
              </View>
              <View style={styles.amenityPill}>
                <MaterialCommunityIcons name="water" size={16} color={colors.primary} />
                <Text style={styles.amenityText}>{t("roommates.amenities.waterReserve", "Water Reserve")}</Text>
              </View>
            </View>
          </View>

          {/* Preferences */}
          {listing.preferences && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t("roommates.detail.preferencesTitle", "Preferences & Habits")}</Text>
              <View style={styles.prefGrid}>
                <View style={styles.prefCard}>
                  <Text style={styles.prefLabel}>{t("roommates.habits.gender", "Preferred Gender")}</Text>
                  <Text style={styles.prefVal}>
                    {listing.preferences.preferredGender || t("roommates.habits.anyMixed", "Any / Mixed")}
                  </Text>
                </View>
                <View style={styles.prefCard}>
                  <Text style={styles.prefLabel}>{t("roommates.habits.cleanliness", "Cleanliness Routine")}</Text>
                  <Text style={styles.prefVal}>
                    {listing.preferences.cleanlinessLevel?.replace(/_/g, " ") || t("roommates.habits.moderate", "Moderate")}
                  </Text>
                </View>
                <View style={styles.prefCard}>
                  <Text style={styles.prefLabel}>{t("roommates.habits.sleep", "Sleep Schedule")}</Text>
                  <Text style={styles.prefVal}>
                    {listing.preferences.sleepSchedule?.replace(/_/g, " ") || t("roommates.habits.flexible", "Flexible")}
                  </Text>
                </View>
                <View style={styles.prefCard}>
                  <Text style={styles.prefLabel}>{t("roommates.habits.smokingPets", "Smoking / Pets")}</Text>
                  <Text style={styles.prefVal}>
                    {listing.preferences.smokingAllowed ? t("roommates.habits.smokingAllowed", "Smoking Allowed") : t("roommates.habits.noSmoking", "No Smoking")} •{" "}
                    {listing.preferences.petsAllowed ? t("roommates.habits.petsWelcome", "Pets Allowed") : t("roommates.habits.noPets", "No Pets")}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Compatibility Breakdown */}
          <CompatibilityIndicator data={compatibility} />

          {/* Rent Sharing Calculator */}
          <RentSharingCalculator
            initialTotalRent={listing.totalMonthlyRent}
            initialOccupants={listing.occupantsTotal || 2}
            initialUtilities={listing.estimatedUtilities || 1000}
            initialDeposit={listing.securityDeposit || listing.monthlyContribution}
            utilitiesIncluded={listing.utilitiesIncluded}
          />

          {/* Host Info */}
          <View style={styles.hostCard}>
            <MaterialCommunityIcons name="account-circle" size={44} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.hostName}>{listing.user?.fullName || "User"}</Text>
              <Text style={styles.hostRole}>
                {listing.profileCategory.replace(/_/g, " ").toLowerCase()}
              </Text>
            </View>

            {listing.userId !== user?.id && (
              <TouchableOpacity
                style={styles.chatIconBtn}
                onPress={() => navigation.navigate("Messages")}
              >
                <MaterialCommunityIcons name="message-text" size={20} color={colors.primary} />
              </TouchableOpacity>
            )}
          </View>

          {/* Safety Banner */}
          <SafetyGuidanceBanner />

          {/* Report Button */}
          <TouchableOpacity
            style={styles.reportBtn}
            onPress={() => setReportModalVisible(true)}
          >
            <MaterialCommunityIcons name="flag-outline" size={16} color={colors.muted} />
            <Text style={styles.reportBtnText}>{t("roommates.detail.report", "Report this listing")}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Footer CTA */}
      <View style={styles.footer}>
        {!isHost ? (
          <TouchableOpacity
            style={styles.applyButton}
            activeOpacity={0.85}
            onPress={() => {
              setProposedBudget(String(listing.monthlyContribution));
              setModalVisible(true);
            }}
          >
            <MaterialCommunityIcons name="send" size={18} color={colors.white} />
            <Text style={styles.applyButtonText}>
              {isOffering ? t("roommates.detail.applyNow", "Apply to Share Room") : t("roommates.detail.connectRoommate", "Connect as Roommate")}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.applyButton, { backgroundColor: colors.text }]}
            onPress={() => navigation.navigate("MyRoommates")}
          >
            <MaterialCommunityIcons name="cog" size={18} color={colors.white} />
            <Text style={styles.applyButtonText}>{t("nav.myRoommates", "Manage in My Roommates Hub")}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Application Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t("roommates.detail.applyModalTitle", "Apply to Share Room")}</Text>
            <Text style={styles.modalSubtitle}>
              Send a personalized intro to {listing.user?.fullName || "the host"}.
            </Text>

            <TextInput
              style={styles.textArea}
              placeholder={t("roommates.form.descPlaceholder", "Introduce yourself, daily schedule, work/study routine...")}
              multiline
              numberOfLines={4}
              value={introMessage}
              onChangeText={setIntroMessage}
            />

            <TextInput
              style={styles.input}
              placeholder={t("roommates.detail.proposedBudget", "Your proposed monthly budget in ETB")}
              keyboardType="numeric"
              value={proposedBudget}
              onChangeText={setProposedBudget}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>{t("common.cancel", "Cancel")}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleApply}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={colors.white} size="small" />
                ) : (
                  <Text style={styles.submitBtnText}>{t("roommates.detail.submitApplication", "Submit Application")}</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Report Modal */}
      <Modal visible={reportModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t("roommates.report.title", "Report Roommate Listing")}</Text>
            <Text style={styles.modalSubtitle}>
              {t("roommates.report.subtitle", "Help us keep the Betkiray community safe and scam-free.")}
            </Text>

            <TextInput
              style={styles.input}
              placeholder={t("roommates.report.reason", "Reason")}
              value={reportReason}
              onChangeText={setReportReason}
            />

            <TextInput
              style={styles.textArea}
              placeholder={t("roommates.report.placeholder", "Additional details...")}
              multiline
              numberOfLines={3}
              value={reportDetails}
              onChangeText={setReportDetails}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setReportModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>{t("common.cancel", "Cancel")}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.submitBtn, { backgroundColor: colors.danger }]}
                onPress={handleReport}
              >
                <Text style={styles.submitBtnText}>{t("roommates.detail.submitReport", "Submit Report")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: 100 },
  heroContainer: { position: "relative" },
  heroImage: { width: "100%", height: 240, backgroundColor: colors.border },
  heroActions: {
    position: "absolute",
    top: 16,
    right: 16,
    flexDirection: "row",
    gap: 8,
  },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  content: { padding: designSystem.spacing.lg, gap: 16 },
  typeBadgeRow: { flexDirection: "row", gap: 8 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: designSystem.borderRadius.sm,
  },
  badgeText: { color: colors.white, fontSize: 11, fontWeight: "700" },
  title: { ...designSystem.typography.h2 },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  locationText: { fontSize: 13, color: colors.muted, fontWeight: "600" },
  priceCard: {
    backgroundColor: colors.card,
    borderRadius: designSystem.borderRadius.md,
    padding: designSystem.spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    ...designSystem.shadows.sm,
  },
  priceLabel: { fontSize: 11, color: colors.muted },
  priceAmount: { fontSize: 20, fontWeight: "800", color: colors.text },
  currency: { fontSize: 13, color: colors.primary, fontWeight: "700" },
  billsText: { fontSize: 11, color: colors.success, fontWeight: "600", marginTop: 2 },
  subPrice: { fontSize: 15, fontWeight: "700", color: colors.text },
  priceDivider: { width: 1, height: "80%", backgroundColor: colors.border },
  section: { gap: 8 },
  sectionTitle: { ...designSystem.typography.h3 },
  bodyText: { ...designSystem.typography.body, lineHeight: 22 },
  amenitiesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  amenityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: designSystem.borderRadius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  amenityText: { fontSize: 12, fontWeight: "600", color: colors.text },
  prefGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  prefCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: colors.card,
    padding: 10,
    borderRadius: designSystem.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  prefLabel: { fontSize: 10, color: colors.muted },
  prefVal: { fontSize: 12, fontWeight: "700", color: colors.text, marginTop: 2 },
  hostCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: designSystem.spacing.md,
    backgroundColor: colors.card,
    borderRadius: designSystem.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hostName: { fontSize: 14, fontWeight: "700", color: colors.text },
  hostRole: { fontSize: 12, color: colors.muted },
  chatIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  reportBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
  },
  reportBtnText: {
    fontSize: 12,
    color: colors.muted,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: designSystem.spacing.md,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  applyButton: {
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: designSystem.borderRadius.md,
  },
  applyButtonText: { color: colors.white, fontWeight: "800", fontSize: 15 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: designSystem.spacing.lg,
    gap: 12,
  },
  modalTitle: { ...designSystem.typography.h3 },
  modalSubtitle: { ...designSystem.typography.caption },
  textArea: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: designSystem.borderRadius.md,
    padding: 10,
    fontSize: 13,
    minHeight: 80,
    textAlignVertical: "top",
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: designSystem.borderRadius.md,
    padding: 10,
    fontSize: 13,
  },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 8 },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 16 },
  cancelBtnText: { color: colors.muted, fontWeight: "600" },
  submitBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: designSystem.borderRadius.md,
  },
  submitBtnText: { color: colors.white, fontWeight: "700" },
});

export default RoommateDetailScreen;
