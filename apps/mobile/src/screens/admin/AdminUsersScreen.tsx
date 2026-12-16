import React from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { colors } from "../../theme/colors";
import Button from "../../components/Button";

type ProfileRow = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

const AdminUsersScreen: React.FC = () => {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery<ProfileRow[]>({
    queryKey: ["adminUsers"],
    queryFn: async () => {
      const res = await api.get<any[]>("/admin/users");
      const list = res.data || [];
      return list.map((u: any) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        status: u.status,
        created_at: u.createdAt || u.created_at,
      }));
    },
  });

  const setStatus = async (id: string, status: "approved" | "rejected") => {
    await api.patch(`/admin/users/${id}/status`, { status });
    qc.invalidateQueries({ queryKey: ["adminUsers"] });
    qc.invalidateQueries({ queryKey: ["adminStats"] });
  };

  if (isLoading) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;

  return (
    <FlatList
      data={data ?? []}
      keyExtractor={(u) => u.id}
      contentContainerStyle={{ padding: 14 }}
      style={{ backgroundColor: colors.bg }}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.name}>{item.name ?? "—"}</Text>
          <Text style={styles.muted}>{item.email}</Text>
          {item.phone ? <Text style={styles.muted}>{item.phone}</Text> : null}
          <View style={styles.row}>
            <View style={[styles.pill, item.status === "approved" ? styles.pillOk : item.status === "pending" ? styles.pillPending : styles.pillReject]}>
              <Text style={styles.pillText}>{item.status}</Text>
            </View>
          </View>
          {item.status !== "approved" && (
            <View style={styles.actions}>
              <Button small title="Approve" onPress={() => setStatus(item.id, "approved")} />
              {item.status !== "rejected" && (
                <Button small variant="danger" title="Reject" onPress={() => setStatus(item.id, "rejected")} />
              )}
            </View>
          )}
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No users.</Text>}
    />
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  card: { backgroundColor: colors.white, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border, marginBottom: 10, gap: 4 },
  name: { fontWeight: "700", color: colors.text, fontSize: 15 },
  muted: { color: colors.muted, fontSize: 13 },
  row: { flexDirection: "row", marginTop: 6 },
  pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  pillOk: { backgroundColor: colors.success }, pillPending: { backgroundColor: colors.warningText }, pillReject: { backgroundColor: colors.danger },
  pillText: { color: colors.white, fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  actions: { flexDirection: "row", gap: 8, marginTop: 8 },
  empty: { textAlign: "center", color: colors.muted, marginTop: 40 },
});

export default AdminUsersScreen;
