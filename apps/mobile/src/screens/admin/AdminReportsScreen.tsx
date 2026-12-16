import React from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { fetchAdminReports, updateReportStatus, setRoomStatus, ReportItem } from "../../lib/rooms";
import { colors } from "../../theme/colors";
import Button from "../../components/Button";

const AdminReportsScreen: React.FC = () => {
  const qc = useQueryClient();
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["adminReports"],
    queryFn: fetchAdminReports,
  });

  const actionMutation = useMutation({
    mutationFn: async ({ reportId, roomId, action }: { reportId: string; roomId: string; action: "dismiss" | "reject_listing" }) => {
      if (action === "dismiss") {
        await updateReportStatus(reportId, "dismissed");
      } else {
        await updateReportStatus(reportId, "actioned");
        await setRoomStatus(roomId, "rejected");
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminReports"] });
      qc.invalidateQueries({ queryKey: ["adminRooms"] });
    },
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={data ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 14 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.reasonText}>{item.reason}</Text>
                <Text style={styles.roomTitle} numberOfLines={1}>
                  🏠 {item.room?.title ?? "Flagged Property"}
                </Text>
              </View>
              <View style={[styles.badge, item.status === "pending" ? styles.badgePending : styles.badgeDone]}>
                <Text style={styles.badgeText}>{item.status.toUpperCase()}</Text>
              </View>
            </View>

            {item.details && (
              <View style={styles.detailsBox}>
                <Text style={styles.detailsText}>{item.details}</Text>
              </View>
            )}

            <Text style={styles.dateText}>
              Reported on {new Date(item.created_at).toLocaleDateString()}
            </Text>

            {item.status === "pending" && (
              <View style={styles.actionRow}>
                <Button
                  small
                  variant="danger"
                  title="Reject Listing"
                  onPress={() => actionMutation.mutate({ reportId: item.id, roomId: item.room_id, action: "reject_listing" })}
                  style={{ flex: 1 }}
                />
                <Button
                  small
                  variant="outline"
                  title="Dismiss Report"
                  onPress={() => actionMutation.mutate({ reportId: item.id, roomId: item.room_id, action: "dismiss" })}
                  style={{ flex: 1 }}
                />
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="shield-check" size={56} color={colors.success} />
            <Text style={styles.emptyTitle}>No Pending Reports</Text>
            <Text style={styles.emptySubtitle}>All user flag reports have been reviewed and resolved.</Text>
          </View>
        }
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor={colors.primary} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
  card: {
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    gap: 6,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  reasonText: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.danger,
  },
  roomTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgePending: {
    backgroundColor: colors.warningText,
  },
  badgeDone: {
    backgroundColor: colors.muted,
  },
  badgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: "800",
  },
  detailsBox: {
    backgroundColor: colors.bg,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  detailsText: {
    fontSize: 13,
    color: colors.text,
  },
  dateText: {
    fontSize: 11,
    color: colors.muted,
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: colors.bg,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
    marginTop: 50,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.muted,
    textAlign: "center",
    marginTop: 6,
  },
});

export default AdminReportsScreen;
