import React from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchAllRoomsAdmin, setRoomStatus } from "../../lib/rooms";
import RoomCard from "../../components/RoomCard";
import Button from "../../components/Button";
import { colors } from "../../theme/colors";

const AdminRoomsScreen: React.FC = () => {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["adminRooms"], queryFn: fetchAllRoomsAdmin });

  const act = async (id: string, status: "approved" | "rejected") => {
    await setRoomStatus(id, status);
    qc.invalidateQueries({ queryKey: ["adminRooms"] });
  };

  if (isLoading) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;

  return (
    <FlatList
      data={data ?? []}
      keyExtractor={(r) => r.id}
      contentContainerStyle={{ padding: 14 }}
      style={{ backgroundColor: colors.bg }}
      renderItem={({ item }) => (
        <View>
          <RoomCard room={item} statusBadge />
          {item.status !== "approved" && (
            <View style={styles.actions}>
              <Button small title="Approve" onPress={() => act(item.id, "approved")} />
              {item.status !== "rejected" && <Button small variant="danger" title="Reject" onPress={() => act(item.id, "rejected")} />}
            </View>
          )}
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No listings.</Text>}
    />
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  actions: { flexDirection: "row", gap: 8, marginTop: -6, marginBottom: 14 },
  empty: { textAlign: "center", color: colors.muted, marginTop: 40 },
});

export default AdminRoomsScreen;
