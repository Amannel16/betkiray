import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { colors } from "../../theme/colors";
import { useAuth } from "../../context/AuthContext";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import Button from "../../components/Button";

type Notif = {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  created_at: string;
  link: string | null;
};

function formatRelativeTime(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 172800) return "Yesterday";
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return dateStr;
  }
}

function getNotifConfig(type?: string, title?: string) {
  const t = (type || "").toLowerCase();
  const titleLower = (title || "").toLowerCase();

  if (t.includes("viewing") || titleLower.includes("viewing") || titleLower.includes("tour")) {
    return { icon: "calendar-clock", color: colors.info, bg: colors.infoLight };
  }
  if (t.includes("chat") || t.includes("message") || titleLower.includes("message")) {
    return { icon: "message-text", color: colors.primary, bg: colors.primaryLight };
  }
  if (t.includes("room") || t.includes("listing") || titleLower.includes("listing") || titleLower.includes("approval")) {
    return { icon: "home-city", color: colors.primaryDark, bg: colors.accentLight };
  }
  if (t.includes("admin") || t.includes("report") || titleLower.includes("report")) {
    return { icon: "shield-alert", color: colors.danger, bg: colors.dangerLight };
  }
  return { icon: "bell-ring", color: colors.primary, bg: colors.primaryLight };
}

const NotificationsScreen: React.FC = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const nav = useNavigation<any>();
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const { data, isLoading, refetch, isRefetching } = useQuery<Notif[]>({
    queryKey: ["notifications", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const res = await api.get<any>("/notifications");
      const list = res.data?.notifications || res.data || [];
      return list.map((n: any) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type,
        read: n.isRead ?? n.read ?? false,
        created_at: n.createdAt || n.created_at,
        link: n.link || null,
      }));
    },
  });

  const markRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      qc.invalidateQueries({ queryKey: ["notifications", user?.id] });
    } catch (err) {
      console.warn("Failed to mark notification read:", err);
    }
  };

  const markAll = async () => {
    if (!user) return;
    try {
      await api.patch("/notifications/read-all");
      qc.invalidateQueries({ queryKey: ["notifications", user.id] });
    } catch (err) {
      console.warn("Failed to mark all notifications read:", err);
    }
  };

  const handlePressNotif = async (item: Notif) => {
    if (!item.read) {
      await markRead(item.id);
    }
    const type = (item.type || "").toLowerCase();
    const link = (item.link || "").toLowerCase();

    if (type.includes("viewing") || link.includes("viewing")) {
      nav.navigate("ViewingRequests");
    } else if (type.includes("message") || type.includes("chat") || link.includes("message") || link.includes("chat")) {
      nav.navigate("Messages");
    } else if (link.includes("room")) {
      const parts = item.link?.split("/");
      const roomId = parts ? parts[parts.length - 1] : null;
      if (roomId && roomId !== "room") {
        nav.navigate("RoomDetail", { id: roomId, title: item.title || "Listing Detail" });
      }
    }
  };

  if (!user) {
    return (
      <View style={styles.center}>
        <View style={styles.guestIconBox}>
          <MaterialCommunityIcons name="bell-outline" size={48} color={colors.primary} />
        </View>
        <Text style={styles.emptyTitle}>Stay Updated with YegnaBet</Text>
        <Text style={styles.emptyTitle}>Stay Updated with Betkiray</Text>
        <Text style={styles.emptySubtitle}>
          Sign in to receive instant notifications about room approvals, viewing request updates, and direct messages.
        </Text>
        <Button title="Sign In" onPress={() => nav.navigate("Auth")} style={{ width: 200, marginTop: 20 }} />
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const notifications = data ?? [];
  const unreadCount = notifications.filter((n) => !n.read).length;
  const filteredData = filter === "unread" ? notifications.filter((n) => !n.read) : notifications;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Top Controls Header */}
      <View style={styles.headerBar}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount} new</Text>
            </View>
          )}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAll} style={styles.markAllBtn}>
            <MaterialCommunityIcons name="check-all" size={16} color={colors.primary} />
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          onPress={() => setFilter("all")}
          style={[styles.filterChip, filter === "all" && styles.filterChipActive]}
        >
          <Text style={[styles.filterChipText, filter === "all" && styles.filterChipTextActive]}>
            All ({notifications.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setFilter("unread")}
          style={[styles.filterChip, filter === "unread" && styles.filterChipActive]}
        >
          <Text style={[styles.filterChipText, filter === "unread" && styles.filterChipTextActive]}>
            Unread ({unreadCount})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredData}
        keyExtractor={(n) => n.id}
        contentContainerStyle={{ padding: 14, paddingBottom: 30 }}
        renderItem={({ item }) => {
          const cfg = getNotifConfig(item.type, item.title);
          return (
            <TouchableOpacity
              onPress={() => handlePressNotif(item)}
              activeOpacity={0.7}
              style={[styles.card, !item.read && styles.unreadCard]}
            >
              <View style={[styles.iconBox, { backgroundColor: cfg.bg }]}>
                <MaterialCommunityIcons name={cfg.icon as any} size={22} color={cfg.color} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.cardTopRow}>
                  <Text style={[styles.title, !item.read && styles.unreadTitle]} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.time}>{formatRelativeTime(item.created_at)}</Text>
                </View>
                <Text style={styles.msg}>{item.message}</Text>
              </View>
              <View style={styles.actionColumn}>
                {!item.read && <View style={styles.dotIndicator} />}
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconBox}>
              <MaterialCommunityIcons name="bell-off-outline" size={42} color={colors.muted} />
            </View>
            <Text style={styles.emptyText}>
              {filter === "unread" ? "No unread notifications." : "No notifications yet."}
            </Text>
            <Text style={styles.emptySubtext}>
              {filter === "unread"
                ? "You're all caught up! Switch to 'All' to view past updates."
                : "When you receive viewing tour updates or messages, they will show up here."}
            </Text>
          </View>
        }
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor={colors.primary} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
    paddingHorizontal: 24,
  },
  guestIconBox: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  headerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
  },
  unreadBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  unreadBadgeText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  markAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  markAllText: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: 12,
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.muted,
  },
  filterChipTextActive: {
    color: colors.white,
    fontWeight: "700",
  },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 1,
  },
  unreadCard: {
    borderColor: colors.primary,
    backgroundColor: colors.bg,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    flex: 1,
    paddingRight: 8,
  },
  unreadTitle: {
    fontWeight: "800",
    color: colors.text,
  },
  msg: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  time: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "500",
  },
  actionColumn: {
    alignItems: "flex-end",
    justifyContent: "center",
    height: "100%",
    paddingLeft: 4,
  },
  dotIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 60,
    paddingHorizontal: 30,
  },
  emptyIconBox: {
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
  emptyText: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  emptySubtext: {
    color: colors.muted,
    textAlign: "center",
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },
  emptySubtitle: {
    color: colors.muted,
    textAlign: "center",
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
  },
});

export default NotificationsScreen;
