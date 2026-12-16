import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { designSystem } from "../../theme/designSystem";
import { RoommateListing } from "../../lib/roommates";
import { api } from "../../lib/api";

export const AdminRoommatesScreen: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: listings, isLoading, refetch, isRefetching } = useQuery<RoommateListing[]>({
    queryKey: ["mobile-admin-roommates"],
    queryFn: async () => {
      const res = await api.get<any>("/roommates/admin/pending");
      const list = res.data || res;
      return Array.isArray(list) ? list : [];
    },
  });

  const handleApprove = (item: RoommateListing) => {
    Alert.alert("Approve Listing", `Approve "${item.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Approve",
        onPress: async () => {
          try {
            await api.patch(`/roommates/${item.id}/admin/status`, { status: "APPROVED" });
            Alert.alert("Success", "Listing approved!");
            queryClient.invalidateQueries({ queryKey: ["mobile-admin-roommates"] });
          } catch (err: any) {
            Alert.alert("Error", err.message || "Failed to approve listing");
          }
        },
      },
    ]);
  };

  const handleReject = (item: RoommateListing) => {
    Alert.alert("Reject Listing", `Reject "${item.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reject",
        style: "destructive",
        onPress: async () => {
          try {
            await api.patch(`/roommates/${item.id}/admin/status`, {
              status: "REJECTED",
              adminNotes: "Does not meet community standards",
            });
            Alert.alert("Success", "Listing rejected.");
            queryClient.invalidateQueries({ queryKey: ["mobile-admin-roommates"] });
          } catch (err: any) {
            Alert.alert("Error", err.message || "Failed to reject listing");
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pending Roommate Listings</Text>
        <Text style={styles.subtitle}>
          Review and moderate roommate listings before publication.
        </Text>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={listings || []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: designSystem.spacing.md, gap: 12 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                refetch();
              }}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardLocation}>
                    {item.subcity ? `${item.subcity}, ` : ""}
                    {item.city} • Posted by {item.user?.fullName || "User"}
                  </Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.listingType.replace(/_/g, " ")}</Text>
                </View>
              </View>

              <Text style={styles.desc} numberOfLines={2}>
                {item.description}
              </Text>

              <View style={styles.priceRow}>
                <Text style={styles.priceVal}>
                  {item.monthlyContribution.toLocaleString()} ETB
                  <Text style={styles.priceSub}> / month</Text>
                </Text>
                <Text style={styles.rentTotal}>
                  Total: {item.totalMonthlyRent.toLocaleString()} ETB
                </Text>
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.btn, styles.rejectBtn]}
                  onPress={() => handleReject(item)}
                >
                  <MaterialCommunityIcons name="close" size={16} color={colors.danger} />
                  <Text style={styles.rejectText}>Reject</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btn, styles.approveBtn]}
                  onPress={() => handleApprove(item)}
                >
                  <MaterialCommunityIcons name="check" size={16} color={colors.white} />
                  <Text style={styles.approveText}>Approve</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.center}>
              <MaterialCommunityIcons name="shield-check-outline" size={48} color={colors.muted} />
              <Text style={styles.emptyTitle}>All caught up!</Text>
              <Text style={styles.emptySub}>No pending roommate listings to review.</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    padding: designSystem.spacing.md,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  title: { ...designSystem.typography.h3 },
  subtitle: { ...designSystem.typography.caption, marginTop: 2 },
  card: {
    backgroundColor: colors.card,
    borderRadius: designSystem.borderRadius.md,
    padding: designSystem.spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...designSystem.shadows.sm,
    gap: 8,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  cardTitle: { ...designSystem.typography.bodyBold },
  cardLocation: { fontSize: 11, color: colors.muted, marginTop: 2 },
  badge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: designSystem.borderRadius.sm,
  },
  badgeText: { fontSize: 9, fontWeight: "700", color: colors.primaryDark },
  desc: { ...designSystem.typography.caption, lineHeight: 18 },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.bg,
    padding: 8,
    borderRadius: designSystem.borderRadius.sm,
  },
  priceVal: { fontSize: 13, fontWeight: "800", color: colors.text },
  priceSub: { fontSize: 11, fontWeight: "400", color: colors.muted },
  rentTotal: { fontSize: 11, color: colors.muted },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: designSystem.borderRadius.sm,
  },
  rejectBtn: {
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.card,
  },
  rejectText: { fontSize: 12, fontWeight: "700", color: colors.danger },
  approveBtn: {
    backgroundColor: colors.success,
  },
  approveText: { fontSize: 12, fontWeight: "700", color: colors.white },
  center: { alignItems: "center", justifyContent: "center", paddingVertical: 50 },
  emptyTitle: { ...designSystem.typography.h3, marginTop: 10 },
  emptySub: { ...designSystem.typography.caption, marginTop: 4 },
});

export default AdminRoommatesScreen;
