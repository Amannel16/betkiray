import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { boostRoomListing, deleteRoom, fetchOwnerRooms, Room, toggleMarkAsRented } from "../../lib/rooms";
import RoomCard from "../../components/RoomCard";
import Button from "../../components/Button";
import { colors } from "../../theme/colors";
import { useAuth } from "../../context/AuthContext";
import type { OwnerStackParamList } from "../../navigation/types";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const OwnerRoomsScreen: React.FC = () => {
  const nav = useNavigation<NativeStackNavigationProp<OwnerStackParamList>>();
  const { user, profile } = useAuth();
  const qc = useQueryClient();

  const [selectedBoostRoom, setSelectedBoostRoom] = useState<Room | null>(null);
  const [boostDays, setBoostDays] = useState<number>(3);
  const [boosting, setBoosting] = useState(false);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["ownerRooms", user?.id],
    enabled: !!user?.id,
    queryFn: () => fetchOwnerRooms(user!.id),
  });

  const markRentedMutation = useMutation({
    mutationFn: async ({ id, isAvailable }: { id: string; isAvailable: boolean }) => {
      await toggleMarkAsRented(id, isAvailable);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ownerRooms", user?.id] });
      qc.invalidateQueries({ queryKey: ["rooms"] });
    },
  });

  const handleDelete = (id: string) => {
    Alert.alert("Delete Room Listing?", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteRoom(id);
          qc.invalidateQueries({ queryKey: ["ownerRooms", user?.id] });
        },
      },
    ]);
  };

  const handleApplyBoost = async () => {
    if (!selectedBoostRoom) return;
    setBoosting(true);
    try {
      await boostRoomListing(selectedBoostRoom.id, boostDays);
      Alert.alert(
        "Listing Boosted! ⚡",
        `Your property ${selectedBoostRoom.title} is now boosted to top search results for ${boostDays} days.`
      );
      setSelectedBoostRoom(null);
      qc.invalidateQueries({ queryKey: ["ownerRooms", user?.id] });
      qc.invalidateQueries({ queryKey: ["rooms"] });
    } catch (e: any) {
      Alert.alert("Boost Failed", e.message ?? "Could not boost listing.");
    } finally {
      setBoosting(false);
    }
  };

  if (profile?.status !== "approved") {
    return (
      <View style={styles.center}>
        <MaterialCommunityIcons name="clock-outline" size={48} color={colors.warning} />
        <Text style={styles.pendingTitle}>Account Verification Pending</Text>
        <Text style={styles.pendingSub}>
          Your landlord account is currently being reviewed by administrators. You will be notified once approved.
        </Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const rooms = data ?? [];
  const activeCount = rooms.filter((r) => r.is_available && r.status === "approved").length;
  const pendingCount = rooms.filter((r) => r.status === "pending").length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Landlord Dashboard Header Stats */}
      <View style={styles.dashboardHeader}>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{rooms.length}</Text>
          <Text style={styles.statLabel}>Total Listings</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: colors.success }]}>{activeCount}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: colors.warning }]}>{pendingCount}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
        <Button
          title="+ Post New Property Listing"
          onPress={() => nav.navigate("RoomForm", {})}
          icon={<MaterialCommunityIcons name="plus-circle" size={18} color={colors.white} />}
        />
      </View>

      {/* Owner Listings List */}
      <FlatList
        data={rooms}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <RoomCard room={item} statusBadge onPress={() => nav.navigate("RoomForm", { id: item.id })} />

            <View style={styles.actionRow}>
              <TouchableOpacity
                onPress={() => setSelectedBoostRoom(item)}
                style={[styles.actionChip, { backgroundColor: colors.gold }]}
              >
                <MaterialCommunityIcons name="lightning-bolt" size={14} color={colors.white} />
                <Text style={[styles.actionChipText, { color: colors.text }]}>Boost</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => markRentedMutation.mutate({ id: item.id, isAvailable: !item.is_available })}
                style={[styles.actionChip, { backgroundColor: item.is_available ? colors.info : colors.success }]}
              >
                <MaterialCommunityIcons name={item.is_available ? "home-lock" : "check-circle-outline"} size={14} color={colors.white} />
                <Text style={styles.actionChipText}>{item.is_available ? "Mark Rented" : "Mark Available"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => nav.navigate("RoomForm", { id: item.id })}
                style={[styles.actionChip, { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border }]}
              >
                <MaterialCommunityIcons name="square-edit-outline" size={14} color={colors.text} />
                <Text style={[styles.actionChipText, { color: colors.text }]}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleDelete(item.id)}
                style={[styles.actionChip, { backgroundColor: colors.dangerLight }]}
              >
                <MaterialCommunityIcons name="trash-can-outline" size={14} color={colors.danger} />
                <Text style={[styles.actionChipText, { color: colors.danger }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="home-plus" size={56} color={colors.muted} />
            <Text style={styles.emptyTitle}>No Properties Listed</Text>
            <Text style={styles.emptySubtitle}>Tap "+ Post New Property Listing" to start receiving renter inquiries.</Text>
          </View>
        }
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor={colors.primary} />}
      />

      {/* Listing Boost Modal */}
      <Modal animationType="slide" transparent visible={!!selectedBoostRoom} onRequestClose={() => setSelectedBoostRoom(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <MaterialCommunityIcons name="lightning-bolt" size={24} color={colors.gold} />
                <Text style={styles.modalTitle}>Boost Listing Exposure</Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedBoostRoom(null)}>
                <MaterialCommunityIcons name="close" size={22} color={colors.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.boostSub}>
              Boosting pins your listing to the top of search results and highlights it with a FEATURED badge.
            </Text>

            <Text style={styles.durationLabel}>Select Duration</Text>
            <View style={styles.durationGrid}>
              {[1, 3, 7, 14].map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => setBoostDays(d)}
                  style={[styles.durationChip, boostDays === d && styles.durationChipActive]}
                >
                  <Text style={[styles.durationText, boostDays === d && styles.durationTextActive]}>
                    {d} {d === 1 ? "Day" : "Days"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Button
              title={boosting ? "Applying Boost..." : `Confirm ${boostDays}-Day Boost`}
              onPress={handleApplyBoost}
              loading={boosting}
              style={{ marginTop: 16 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: colors.bg,
    gap: 10,
  },
  pendingTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },
  pendingSub: {
    fontSize: 13,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 18,
  },
  dashboardHeader: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.white,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  statNum: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
  },
  statLabel: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: "600",
    marginTop: 2,
  },
  cardWrapper: {
    marginBottom: 8,
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: -8,
    marginBottom: 16,
  },
  actionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionChipText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
    marginTop: 40,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  boostSub: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 18,
  },
  durationLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
    marginTop: 6,
  },
  durationGrid: {
    flexDirection: "row",
    gap: 10,
  },
  durationChip: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: colors.bg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  durationChipActive: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  durationText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
  },
  durationTextActive: {
    color: colors.white,
  },
});

export default OwnerRoomsScreen;
