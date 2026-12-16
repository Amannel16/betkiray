import React, { useState } from "react";
import { Alert, Share, StyleSheet, Text, TouchableOpacity, View, ScrollView } from "react-native";
import { colors } from "../../theme/colors";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/Button";
import VerifiedBadge from "../../components/VerifiedBadge";
import LanguageSwitcher from "../../components/LanguageSwitcher";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useNavigation } from "@react-navigation/native";
import AuthGate from "../auth/AuthGate";

const WEB_URL = "https://betkiray.com";

const ProfileScreen: React.FC = () => {
  const { profile, role, user, signOut } = useAuth();
  const nav = useNavigation<any>();
  const [langOpen, setLangOpen] = useState(false);

  const { data: rewards } = useQuery({
    queryKey: ["rewards", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const res = await api.get<any>("/users/me/rewards");
      return Number(res.data?.totalBoostDays ?? 0);
    },
  });

  const { data: refCount } = useQuery({
    queryKey: ["refCount", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const res = await api.get<any>("/users/me/referrals");
      return Number(res.data?.converted ?? 0);
    },
  });

  const referralCode = profile?.referral_code || profile?.referralCode;

  const shareInvite = async () => {
    if (!referralCode) return;
    const link = `${WEB_URL}/auth?ref=${referralCode}`;
    await Share.share({ message: `Find your next home in Ethiopia on Betkiray! Use my referral code ${referralCode} or link: ${link}` });
  };

  if (!user) return <AuthGate />;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      {/* Profile Card */}
      <View style={styles.card}>
        <View style={styles.avatarWrap}>
          <MaterialCommunityIcons name="account" size={40} color={colors.primary} />
        </View>
        <Text style={styles.name}>{profile?.name ?? "Marketplace User"}</Text>
        <Text style={styles.email}>{profile?.email}</Text>

        <View style={styles.pillRow}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>Role: {(role ?? "renter").toUpperCase()}</Text>
          </View>
          <View style={[styles.pill, { backgroundColor: profile?.status === "approved" ? colors.successLight : colors.warningLight }]}>
            <Text style={[styles.pillText, { color: profile?.status === "approved" ? colors.success : colors.warningText }]}>
              Status: {profile?.status ?? "pending"}
            </Text>
          </View>
          {profile?.status === "approved" && <VerifiedBadge type="owner" small />}
        </View>
      </View>

      {/* Quick Navigation Menu */}
      <View style={styles.menuBox}>
        <Text style={styles.menuTitle}>Activity Shortcuts</Text>

        <TouchableOpacity style={styles.menuItem} onPress={() => nav.navigate("ViewingRequests")}>
          <MaterialCommunityIcons name="calendar-clock" size={22} color={colors.primary} />
          <Text style={styles.menuText}>Viewing Schedule Requests</Text>
          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.muted} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => nav.navigate("Messages")}>
          <MaterialCommunityIcons name="message-text-outline" size={22} color={colors.primary} />
          <Text style={styles.menuText}>In-App Messages</Text>
          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.muted} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => nav.navigate("Favorites")}>
          <MaterialCommunityIcons name="heart-outline" size={22} color={colors.primary} />
          <Text style={styles.menuText}>Saved Properties</Text>
          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.muted} />
        </TouchableOpacity>
      </View>

      {/* Referral & Boost Rewards Box */}
      <View style={styles.card}>
        <Text style={styles.sectionHeader}>Referrals & Boost Credits</Text>
        <Text style={styles.code}>{referralCode ?? "YB-2026"}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{refCount ?? 0}</Text>
            <Text style={styles.statLabel}>Referrals</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{rewards ?? 0}</Text>
            <Text style={styles.statLabel}>Free Boost Days</Text>
          </View>
        </View>
        <Button
          title="Share Invite Link"
          variant="outline"
          onPress={shareInvite}
          style={{ marginTop: 12 }}
        />
      </View>

      {/* Language Preferences */}
      <View style={styles.menuBox}>
        <TouchableOpacity style={styles.menuItem} onPress={() => setLangOpen(true)}>
          <MaterialCommunityIcons name="translate" size={22} color={colors.primary} />
          <Text style={styles.menuText}>Change App Language</Text>
          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.muted} />
        </TouchableOpacity>
      </View>

      <LanguageSwitcher visible={langOpen} onClose={() => setLangOpen(false)} />

      {/* Sign Out Button */}
      <Button
        title="Sign Out"
        variant="danger"
        onPress={() => {
          Alert.alert("Sign Out", "Are you sure you want to sign out?", [
            { text: "Cancel", style: "cancel" },
            { text: "Sign Out", style: "destructive", onPress: signOut },
          ]);
        }}
        style={{ marginTop: 20 }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  avatarWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  name: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  email: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  pillRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    alignItems: "center",
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.bg,
  },
  pillText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.text,
  },
  menuBox: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.muted,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 6,
  },
  code: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 2,
    color: colors.primary,
    marginVertical: 6,
  },
  statsRow: {
    flexDirection: "row",
    gap: 16,
    marginVertical: 8,
    width: "100%",
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.bg,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  statNum: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
});

export default ProfileScreen;
