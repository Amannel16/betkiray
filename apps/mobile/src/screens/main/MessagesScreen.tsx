import React, { useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { fetchUserConversations, Conversation } from "../../lib/rooms";
import { colors } from "../../theme/colors";
import { useAuth } from "../../context/AuthContext";
import AuthGate from "../auth/AuthGate";

export const MessagesScreen: React.FC = () => {
  const { user } = useAuth();
  const nav = useNavigation<any>();
  const [q, setQ] = useState("");

  const { data: conversations, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["conversations", user?.id],
    enabled: !!user?.id,
    queryFn: () => fetchUserConversations(user!.id),
  });

  if (!user) return <AuthGate />;

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const filtered = (conversations ?? []).filter((c) => {
    if (!q.trim()) return true;
    const s = q.toLowerCase();
    return c.room?.title?.toLowerCase().includes(s) || c.last_message?.toLowerCase().includes(s);
  });

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchBar}>
        <MaterialCommunityIcons name="magnify" size={20} color={colors.muted} />
        <TextInput
          placeholder="Search conversations..."
          placeholderTextColor={colors.muted}
          value={q}
          onChangeText={setQ}
          style={styles.searchInput}
        />
      </View>

      {/* Real Conversations List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() =>
              nav.navigate("Chat", {
                conversationId: item.id,
                propertyTitle: item.room?.title,
                otherUserName: item.renter_id === user.id ? "Landlord Inquiry" : "Renter Inquiry",
              })
            }
            style={styles.card}
          >
            <View style={styles.avatar}>
              <MaterialCommunityIcons name="account" size={24} color={colors.primary} />
            </View>
            <View style={styles.body}>
              <View style={styles.row}>
                <Text style={styles.senderName} numberOfLines={1}>
                  {item.renter_id === user.id ? "Property Owner" : "Interested Renter"}
                </Text>
                <Text style={styles.timeText}>
                  {new Date(item.updated_at).toLocaleDateString([], { month: "short", day: "numeric" })}
                </Text>
              </View>
              {item.room?.title && (
                <Text style={styles.propertyTitle} numberOfLines={1}>
                  🏠 {item.room.title}
                </Text>
              )}
              <Text style={styles.lastMessage} numberOfLines={1}>
                {item.last_message ?? "Tap to start conversation..."}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="message-text-outline" size={56} color={colors.muted} />
            <Text style={styles.emptyTitle}>No Conversations Yet</Text>
            <Text style={styles.emptySubtitle}>
              When you message property landlords regarding listings, your conversation threads will appear here.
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
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    margin: 16,
    marginBottom: 4,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: colors.text,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  body: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  senderName: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  timeText: {
    fontSize: 11,
    color: colors.muted,
  },
  propertyTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
    marginTop: 2,
  },
  lastMessage: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 4,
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

export default MessagesScreen;
