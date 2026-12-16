import React, { useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { api } from "../../lib/api";
import { fetchApprovedRooms, Room } from "../../lib/rooms";
import RoomCard from "../../components/RoomCard";
import PropertyComparisonModal from "../../components/PropertyComparisonModal";
import Button from "../../components/Button";
import { colors } from "../../theme/colors";
import { useAuth } from "../../context/AuthContext";
import AuthGate from "../auth/AuthGate";

const FavoritesScreen: React.FC = () => {
  const { user } = useAuth();
  const nav = useNavigation<any>();
  const qc = useQueryClient();
  const [comparedRoomIds, setComparedRoomIds] = useState<string[]>([]);
  const [comparisonModalVisible, setComparisonModalVisible] = useState(false);

  const { data: favIds, isLoading: isFavsLoading, refetch, isRefetching } = useQuery({
    queryKey: ["favorites", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const res = await api.get<string[]>("/favorites/ids");
      return (res.data ?? []) as string[];
    },
  });

  const { data: allRooms, isLoading: isRoomsLoading } = useQuery({
    queryKey: ["rooms"],
    queryFn: fetchApprovedRooms,
  });

  const removeFavMutation = useMutation({
    mutationFn: async (roomId: string) => {
      if (!user) return;
      await api.delete(`/favorites/${roomId}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["favorites", user?.id] });
      qc.invalidateQueries({ queryKey: ["userFavorites", user?.id] });
    },
  });

  if (!user) return <AuthGate />;

  const isLoading = isFavsLoading || isRoomsLoading;
  const favoriteRooms = (allRooms ?? []).filter((room) => favIds?.includes(room.id));
  const comparedRooms = favoriteRooms.filter((r) => comparedRoomIds.includes(r.id));

  const toggleCompare = (id: string) => {
    setComparedRoomIds((prev) =>
      prev.includes(id) ? prev.filter((rId) => rId !== id) : [...prev, id]
    );
  };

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
        data={favoriteRooms}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <RoomCard
            room={item}
            onPress={() => nav.navigate("Rooms", { screen: "RoomDetail", params: { id: item.id, title: item.title } })}
            isFavorite={true}
            onFavoritePress={() => removeFavMutation.mutate(item.id)}
            isSelectableForCompare
            isCompared={comparedRoomIds.includes(item.id)}
            onCompareToggle={() => toggleCompare(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="heart-outline" size={64} color={colors.muted} />
            <Text style={styles.emptyTitle}>No Saved Properties</Text>
            <Text style={styles.emptySubtitle}>
              Tap the heart icon on any property card to save homes for quick comparison and access later.
            </Text>
            <Button
              title="Explore Available Homes"
              onPress={() => nav.navigate("Rooms")}
              style={{ marginTop: 16, width: 200 }}
            />
          </View>
        }
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor={colors.primary} />}
      />

      {/* Floating Compare Bar */}
      {comparedRoomIds.length > 0 && (
        <View style={styles.floatingBar}>
          <Text style={styles.floatingText}>{comparedRoomIds.length} properties selected to compare</Text>
          <TouchableOpacity onPress={() => setComparisonModalVisible(true)} style={styles.compareBtn}>
            <Text style={styles.compareBtnText}>Compare Now</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Comparison Modal */}
      <PropertyComparisonModal
        visible={comparisonModalVisible}
        onClose={() => setComparisonModalVisible(false)}
        rooms={comparedRooms}
        onRemoveRoom={toggleCompare}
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
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
    marginTop: 60,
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
  floatingBar: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: colors.text,
    padding: 12,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 8,
  },
  floatingText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "600",
  },
  compareBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  compareBtnText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
  },
});

export default FavoritesScreen;
