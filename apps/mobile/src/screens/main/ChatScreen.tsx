import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { fetchMessages, sendMessage, MessageItem } from "../../lib/rooms";
import { colors } from "../../theme/colors";
import { useAuth } from "../../context/AuthContext";

type RouteParams = {
  Chat: {
    conversationId: string;
    propertyTitle?: string;
    otherUserName?: string;
  };
};

export const ChatScreen: React.FC = () => {
  const route = useRoute<RouteProp<RouteParams, "Chat">>();
  const { conversationId, propertyTitle, otherUserName } = route.params;
  const { user } = useAuth();
  const qc = useQueryClient();
  const [text, setText] = useState("");

  const { data: messages, isLoading } = useQuery({
    queryKey: ["messages", conversationId],
    enabled: !!conversationId,
    queryFn: () => fetchMessages(conversationId),
    refetchInterval: 3000, // Poll every 3 seconds for realtime sync
  });

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!user) return;
      await sendMessage({ conversationId, senderId: user.id, content });
    },
    onSuccess: () => {
      setText("");
      qc.invalidateQueries({ queryKey: ["messages", conversationId] });
      qc.invalidateQueries({ queryKey: ["conversations", user?.id] });
    },
  });

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    sendMutation.mutate(trimmed);
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      style={styles.container}
    >
      {/* Header Property Bar */}
      <View style={styles.headerBar}>
        <MaterialCommunityIcons name="home-city-outline" size={20} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={styles.otherUser}>{otherUserName ?? "Landlord Inquiry"}</Text>
          {propertyTitle && <Text style={styles.propertyTitle} numberOfLines={1}>{propertyTitle}</Text>}
        </View>
      </View>

      {/* Messages List */}
      <FlatList
        data={messages ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        renderItem={({ item }) => {
          const isMine = item.sender_id === user?.id;
          return (
            <View style={[styles.bubbleWrap, isMine ? styles.mineWrap : styles.otherWrap]}>
              <View style={[styles.bubble, isMine ? styles.mineBubble : styles.otherBubble]}>
                <Text style={[styles.messageText, isMine && { color: colors.white }]}>{item.content}</Text>
                <Text style={[styles.timeText, isMine && { color: "rgba(255,255,255,0.7)" }]}>
                  {new Date(item.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="chat-outline" size={48} color={colors.muted} />
            <Text style={styles.emptyTitle}>Start Conversation</Text>
            <Text style={styles.emptySubtitle}>Send a message to inquire about property viewing, price negotiation, or details.</Text>
          </View>
        }
      />

      {/* Message Input Toolbar */}
      <View style={styles.inputToolbar}>
        <TextInput
          placeholder="Type a message..."
          placeholderTextColor={colors.muted}
          value={text}
          onChangeText={setText}
          style={styles.input}
          multiline
        />
        <TouchableOpacity
          onPress={handleSend}
          disabled={!text.trim() || sendMutation.isPending}
          style={[styles.sendBtn, !text.trim() && { opacity: 0.5 }]}
        >
          <MaterialCommunityIcons name="send" size={20} color={colors.white} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  otherUser: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  propertyTitle: {
    fontSize: 12,
    color: colors.muted,
  },
  bubbleWrap: {
    flexDirection: "row",
    marginVertical: 2,
  },
  mineWrap: {
    justifyContent: "flex-end",
  },
  otherWrap: {
    justifyContent: "flex-start",
  },
  bubble: {
    maxWidth: "80%",
    padding: 12,
    borderRadius: 16,
  },
  mineBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 2,
  },
  otherBubble: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 2,
  },
  messageText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  timeText: {
    fontSize: 10,
    color: colors.muted,
    alignSelf: "flex-end",
    marginTop: 4,
  },
  inputToolbar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    padding: 10,
    borderTopWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: colors.bg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
    maxHeight: 100,
    color: colors.text,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
    marginTop: 40,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.muted,
    textAlign: "center",
    marginTop: 4,
  },
});

export default ChatScreen;
