import React from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { colors } from "../../theme/colors";

const AdminStatsScreen: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["adminStats"],
    queryFn: async () => {
      const res = await api.get<any>("/admin/stats");
      const d = res.data;
      return {
        users: d?.userStats?.total ?? 0,
        pendingUsers: d?.userStats?.pending ?? 0,
        rooms: d?.roomStats?.total ?? 0,
        pendingRooms: d?.roomStats?.pending ?? 0,
        referrals: d?.referralStats?.total ?? 0,
        converted: d?.referralStats?.converted ?? 0,
      };
    },
  });

  if (isLoading || !data) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;

  const cards = [
    { label: "Total Users", value: data.users, tone: colors.primary },
    { label: "Pending Users", value: data.pendingUsers, tone: colors.warning },
    { label: "Total Rooms", value: data.rooms, tone: colors.info },
    { label: "Pending Rooms", value: data.pendingRooms, tone: colors.warning },
    { label: "Referrals", value: data.referrals, tone: colors.accent },
    { label: "Converted", value: data.converted, tone: colors.success },
  ];

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.wrap}>
      <Text style={styles.heading}>Platform overview</Text>
      <View style={styles.grid}>
        {cards.map((c) => (
          <View key={c.label} style={[styles.card, { borderLeftColor: c.tone }]}>
            <Text style={styles.value}>{c.value}</Text>
            <Text style={styles.label}>{c.label}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  wrap: { padding: 16, gap: 12 },
  heading: { fontSize: 18, fontWeight: "800", color: colors.text, marginBottom: 4 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  card: { width: "48%", backgroundColor: colors.white, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: colors.border, borderLeftWidth: 4 },
  value: { fontSize: 26, fontWeight: "800", color: colors.text },
  label: { color: colors.muted, marginTop: 4, fontSize: 13 },
});

export default AdminStatsScreen;
