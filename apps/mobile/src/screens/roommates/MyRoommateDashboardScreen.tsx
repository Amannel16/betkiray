import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { designSystem } from "../../theme/designSystem";
import { roommatesMobileApi, RoommateListing } from "../../lib/roommates";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";
import { useTranslation } from "react-i18next";

export const MyRoommateDashboardScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<"listings" | "applications" | "saved">("listings");

  // Queries
  const { data: listings, isLoading: listingsLoading, refetch: refetchListings } = useQuery({
    queryKey: ["mobile-my-roommates"],
    queryFn: () => roommatesMobileApi.getMyListings(),
    enabled: !!user,
  });

  const { data: applications, isLoading: appsLoading, refetch: refetchApps } = useQuery({
    queryKey: ["mobile-my-roommate-apps"],
    queryFn: () => roommatesMobileApi.getMyApplications(),
    enabled: !!user,
  });

  const handleDeleteListing = (id: string) => {
    Alert.alert("Confirm Delete", "Are you sure you want to remove this listing?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/roommates/${id}`);
            queryClient.invalidateQueries({ queryKey: ["mobile-my-roommates"] });
          } catch {
            Alert.alert("Error", "Failed to delete listing");
          }
        },
      },
    ]);
  };

  const handleWithdrawApp = (appId: string) => {
    Alert.alert("Withdraw Application", "Withdraw this application?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Withdraw",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/roommates/applications/${appId}`);
            queryClient.invalidateQueries({ queryKey: ["mobile-my-roommate-apps"] });
          } catch {
            Alert.alert("Error", "Failed to withdraw application");
          }
        },
      },
    ]);
  };

  const handleUpdateAppStatus = (appId: string, status: "ACCEPTED" | "REJECTED") => {
    const isAccept = status === "ACCEPTED";
    Alert.alert(
      isAccept ? "Accept Roommate" : "Decline Application",
      isAccept
        ? "Accepting will claim 1 occupancy spot and share contact info."
        : "Are you sure you want to decline this applicant?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: isAccept ? "Confirm Acceptance" : "Decline",
          style: isAccept ? "default" : "destructive",
          onPress: async () => {
            try {
              await api.patch(`/roommates/applications/${appId}/status`, { status });
              Alert.alert("Success", isAccept ? "Roommate accepted!" : "Application declined.");
              queryClient.invalidateQueries({ queryKey: ["mobile-my-roommates"] });
              queryClient.invalidateQueries({ queryKey: ["mobile-my-roommate-apps"] });
            } catch (err: any) {
              Alert.alert("Error", err.message || "Failed to update status");
            }
          },
        },
      ]
    );
  };

  if (!user) {
    return (
      <View style={styles.center}>
        <MaterialCommunityIcons name="account-lock" size={48} color={colors.muted} />
        <Text style={styles.emptyTitle}>{t("roommates.dashboard.signInRequired", "Sign In Required")}</Text>
        <Text style={styles.emptySub}>{t("roommates.dashboard.signInPrompt", "Please sign in to view your roommate dashboard.")}</Text>
        <TouchableOpacity
          style={styles.signInBtn}
          onPress={() => navigation.navigate("Auth")}
        >
          <Text style={styles.signInBtnText}>{t("auth.signIn", "Sign In")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === "listings" && styles.tabBtnActive]}
          onPress={() => setActiveTab("listings")}
        >
          <Text style={[styles.tabText, activeTab === "listings" && styles.tabTextActive]}>
            {t("roommates.dashboard.myListings", "My Listings")} ({listings?.length || 0})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === "applications" && styles.tabBtnActive]}
          onPress={() => setActiveTab("applications")}
        >
          <Text style={[styles.tabText, activeTab === "applications" && styles.tabTextActive]}>
            {t("roommates.dashboard.myApplications", "Applications")} ({applications?.length || 0})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab 1: Listings */}
      {activeTab === "listings" && (
        <View style={styles.tabContent}>
          {listingsLoading ? (
            <ActivityIndicator style={{ marginTop: 40 }} size="large" color={colors.primary} />
          ) : (
            <FlatList
              data={listings || []}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ padding: designSystem.spacing.md, gap: 12 }}
              renderItem={({ item }) => (
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.cardLocation}>
                        {item.subcity ? `${item.subcity}, ` : ""}
                        {item.city}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor:
                            item.status === "approved"
                              ? colors.successLight
                              : colors.warningLight,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          {
                            color:
                              item.status === "approved"
                                ? colors.success
                                : colors.warningText,
                          },
                        ]}
                      >
                        {item.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                      <Text style={styles.statLabel}>{t("roommates.stats.monthlyShare", "Monthly Share")}</Text>
                      <Text style={styles.statVal}>
                        {item.monthlyContribution.toLocaleString()} ETB
                      </Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statLabel}>{t("roommates.stats.occupancy", "Occupancy")}</Text>
                      <Text style={styles.statVal}>
                        {item.occupantsCurrent}/{item.occupantsTotal}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={styles.actionBtnOutline}
                      onPress={() =>
                        navigation.navigate("RoommateDetail", {
                          id: item.id,
                          title: item.title,
                        })
                      }
                    >
                      <MaterialCommunityIcons name="eye-outline" size={16} color={colors.muted} />
                      <Text style={styles.actionBtnText}>{t("common.view", "View")}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actionBtnOutline}
                      onPress={() =>
                        navigation.navigate("CreateRoommate", { id: item.id })
                      }
                    >
                      <MaterialCommunityIcons name="pencil-outline" size={16} color={colors.muted} />
                      <Text style={styles.actionBtnText}>{t("common.edit", "Edit")}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actionBtnDanger}
                      onPress={() => handleDeleteListing(item.id)}
                    >
                      <MaterialCommunityIcons name="trash-can-outline" size={16} color={colors.danger} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
              ListEmptyComponent={
                <View style={styles.emptyCenter}>
                  <Text style={styles.emptyTitle}>{t("roommates.dashboard.noListings", "No listings created yet")}</Text>
                  <Text style={styles.emptySub}>{t("roommates.dashboard.noListingsSubtitle", "Post a shared room to find roommates.")}</Text>
                  <TouchableOpacity
                    style={styles.createBtn}
                    onPress={() => navigation.navigate("CreateRoommate")}
                  >
                    <Text style={styles.createBtnText}>{t("roommates.browse.postBtn", "Post Listing")}</Text>
                  </TouchableOpacity>
                </View>
              }
            />
          )}
        </View>
      )}

      {/* Tab 2: Applications */}
      {activeTab === "applications" && (
        <View style={styles.tabContent}>
          {appsLoading ? (
            <ActivityIndicator style={{ marginTop: 40 }} size="large" color={colors.primary} />
          ) : (
            <FlatList
              data={applications || []}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ padding: designSystem.spacing.md, gap: 12 }}
              renderItem={({ item }) => {
                const isSentByMe = item.applicantId === user?.id;
                return (
                  <View style={styles.card}>
                    <View style={styles.cardHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle}>
                          {isSentByMe
                            ? `Applied to: ${item.listing?.title || "Listing"}`
                            : `Applicant: ${item.applicant?.fullName || "User"}`}
                        </Text>
                        <Text style={styles.cardLocation}>
                          Budget: {item.proposedMonthlyBudget.toLocaleString()} ETB / mo
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          {
                            backgroundColor:
                              item.status === "ACCEPTED"
                                ? colors.successLight
                                : item.status === "REJECTED"
                                ? colors.dangerLight
                                : colors.warningLight,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            {
                              color:
                                item.status === "ACCEPTED"
                                  ? colors.success
                                  : item.status === "REJECTED"
                                  ? colors.danger
                                  : colors.warningText,
                            },
                          ]}
                        >
                          {item.status}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.introNote} numberOfLines={3}>
                      "{item.introductionMessage}"
                    </Text>

                    {/* Actions */}
                    <View style={styles.cardActions}>
                      {isSentByMe && item.status === "PENDING" && (
                        <TouchableOpacity
                          style={styles.actionBtnDanger}
                          onPress={() => handleWithdrawApp(item.id)}
                        >
                          <Text style={{ color: colors.danger, fontWeight: "600", fontSize: 12 }}>
                            {t("roommates.applications.withdraw", "Withdraw")}
                          </Text>
                        </TouchableOpacity>
                      )}

                      {!isSentByMe && item.status === "PENDING" && (
                        <View style={{ flexDirection: "row", gap: 8 }}>
                          <TouchableOpacity
                            style={[styles.actionBtnOutline, { borderColor: colors.danger }]}
                            onPress={() => handleUpdateAppStatus(item.id, "REJECTED")}
                          >
                            <Text style={{ color: colors.danger, fontWeight: "600", fontSize: 12 }}>
                              {t("roommates.applications.decline", "Decline")}
                            </Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={[styles.actionBtnSolid, { backgroundColor: colors.success }]}
                            onPress={() => handleUpdateAppStatus(item.id, "ACCEPTED")}
                          >
                            <Text style={{ color: colors.white, fontWeight: "700", fontSize: 12 }}>
                              {t("roommates.applications.accept", "Accept")}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}

                      <TouchableOpacity
                        style={styles.actionBtnOutline}
                        onPress={() => navigation.navigate("Messages")}
                      >
                        <MaterialCommunityIcons name="message-text" size={16} color={colors.primary} />
                        <Text style={[styles.actionBtnText, { color: colors.primary }]}>{t("roommates.applications.chat", "Chat")}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              }}
              ListEmptyComponent={
                <View style={styles.emptyCenter}>
                  <Text style={styles.emptyTitle}>{t("roommates.applications.noApplications", "No applications")}</Text>
                  <Text style={styles.emptySub}>
                    Applications you send or receive will appear here.
                  </Text>
                </View>
              }
            />
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  tabBar: {
    flexDirection: "row",
    backgroundColor: colors.card,
    padding: designSystem.spacing.sm,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: designSystem.borderRadius.sm,
  },
  tabBtnActive: {
    backgroundColor: colors.bg,
    borderBottomWidth: 2,
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: "700",
  },
  tabContent: {
    flex: 1,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: designSystem.borderRadius.md,
    padding: designSystem.spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...designSystem.shadows.sm,
    gap: 8,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  cardTitle: {
    ...designSystem.typography.bodyBold,
  },
  cardLocation: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: designSystem.borderRadius.sm,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: "800",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: colors.bg,
    padding: 8,
    borderRadius: designSystem.borderRadius.sm,
  },
  statBox: {
    flex: 1,
  },
  statLabel: {
    fontSize: 10,
    color: colors.muted,
  },
  statVal: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
    marginTop: 1,
  },
  introNote: {
    fontSize: 12,
    color: colors.text,
    backgroundColor: colors.bg,
    padding: 8,
    borderRadius: designSystem.borderRadius.sm,
    lineHeight: 18,
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  actionBtnOutline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: designSystem.borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  actionBtnSolid: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: designSystem.borderRadius.sm,
  },
  actionBtnDanger: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: designSystem.borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  emptyCenter: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
  },
  emptyTitle: {
    ...designSystem.typography.h3,
    marginTop: 10,
  },
  emptySub: {
    ...designSystem.typography.caption,
    textAlign: "center",
    marginTop: 4,
  },
  signInBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: designSystem.borderRadius.md,
    marginTop: 16,
  },
  signInBtnText: {
    color: colors.white,
    fontWeight: "700",
  },
  createBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: designSystem.borderRadius.md,
    marginTop: 12,
  },
  createBtnText: {
    color: colors.white,
    fontWeight: "700",
    fontSize: 13,
  },
});

export default MyRoommateDashboardScreen;
