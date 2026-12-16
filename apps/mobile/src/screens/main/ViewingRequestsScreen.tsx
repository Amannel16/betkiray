import React from "react";
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { fetchUserViewingRequests, updateViewingRequestStatus, ViewingRequest } from "../../lib/rooms";
import { colors } from "../../theme/colors";
import { useAuth } from "../../context/AuthContext";
import AuthGate from "../auth/AuthGate";
import Button from "../../components/Button";

const ViewingRequestsScreen: React.FC = () => {
  const { user, role } = useAuth();
  const qc = useQueryClient();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["viewingRequests", user?.id],
    enabled: !!user?.id,
    queryFn: () => fetchUserViewingRequests(user!.id),
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await updateViewingRequestStatus(id, status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["viewingRequests", user?.id] });
    },
  });

  if (!user) return <AuthGate />;

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const isOwner = role === "owner" || role === "admin";

  return (
    <View style={styles.container}>
      <FlatList
        data={data ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <RequestCard
            item={item}
            isOwner={isOwner}
            onUpdateStatus={(status) => updateStatusMutation.mutate({ id: item.id, status })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="calendar-clock" size={56} color={colors.muted} />
            <Text style={styles.emptyTitle}>No Viewing Requests</Text>
            <Text style={styles.emptySubtitle}>
              {isOwner
                ? "When renters request property viewing tours for your listings, they will appear here."
                : "When you schedule property viewing tours with landlords, your appointments will appear here."}
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor={colors.primary} />
        }
      />
    </View>
  );
};

const RequestCard: React.FC<{
  item: ViewingRequest;
  isOwner: boolean;
  onUpdateStatus: (status: string) => void;
}> = ({ item, isOwner, onUpdateStatus }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "accepted":
        return colors.success;
      case "rejected":
        return colors.danger;
      case "rescheduled":
        return colors.warning;
      case "completed":
        return colors.info;
      default:
        return colors.primary;
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.roomTitle} numberOfLines={1}>
          {item.room?.title ?? "Property Viewing Tour"}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.row}>
        <MaterialCommunityIcons name="calendar" size={16} color={colors.primary} />
        <Text style={styles.infoText}>{item.requested_date}</Text>
        <MaterialCommunityIcons name="clock-outline" size={16} color={colors.primary} style={{ marginLeft: 12 }} />
        <Text style={styles.infoText}>{item.requested_time}</Text>
      </View>

      {item.message && (
        <View style={styles.noteBox}>
          <Text style={styles.noteLabel}>Note from Renter:</Text>
          <Text style={styles.noteText}>{item.message}</Text>
        </View>
      )}

      {item.room && (
        <Text style={styles.locationText}>
          📍 {item.room.area}, {item.room.city} • {Number(item.room.price).toLocaleString()} Birr/mo
        </Text>
      )}

      {/* Owner Actions */}
      {isOwner && item.status === "pending" && (
        <View style={styles.actionRow}>
          <Button
            small
            title="Accept Tour"
            onPress={() => onUpdateStatus("accepted")}
            style={{ flex: 1 }}
          />
          <Button
            small
            variant="danger"
            title="Reject"
            onPress={() => onUpdateStatus("rejected")}
            style={{ flex: 1 }}
          />
        </View>
      )}

      {item.status === "accepted" && (
        <View style={styles.actionRow}>
          <Button
            small
            variant="outline"
            title="Mark Completed"
            onPress={() => onUpdateStatus("completed")}
            style={{ flex: 1 }}
          />
        </View>
      )}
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
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  roomTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: "800",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  infoText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
    marginLeft: 4,
  },
  noteBox: {
    backgroundColor: colors.bg,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 4,
  },
  noteLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.muted,
  },
  noteText: {
    fontSize: 13,
    color: colors.text,
    marginTop: 2,
  },
  locationText: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 4,
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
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
    lineHeight: 18,
  },
});

export default ViewingRequestsScreen;
