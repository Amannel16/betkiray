import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RouteProp, useRoute, useNavigation } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { fetchRoomById, fetchOrCreateConversation, getImages } from "../../lib/rooms";
import { colors } from "../../theme/colors";
import { api } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/Button";
import VerifiedBadge from "../../components/VerifiedBadge";
import ScheduleViewingModal from "../../components/ScheduleViewingModal";
import ReportModal from "../../components/ReportModal";
import type { RoomsStackParamList } from "../../navigation/types";

const { width } = Dimensions.get("window");

const RoomDetailScreen: React.FC = () => {
  const route = useRoute<RouteProp<RoomsStackParamList, "RoomDetail">>();
  const id = route.params.id;
  const { user } = useAuth();
  const qc = useQueryClient();
  const nav = useNavigation<any>();
  const [idx, setIdx] = useState(0);
  const [scheduleModalVisible, setScheduleModalVisible] = useState(false);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [startingChat, setStartingChat] = useState(false);

  const { data: room, isLoading } = useQuery({
    queryKey: ["room", id],
    queryFn: () => fetchRoomById(id),
  });

  const { data: favIds } = useQuery({
    queryKey: ["favorites", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const res = await api.get<string[]>("/favorites/ids");
      return (res.data ?? []) as string[];
    },
  });
  const fav = !!favIds?.includes(id);

  const toggleFav = useMutation({
    mutationFn: async () => {
      if (!user) return;
      if (fav) {
        await api.delete(`/favorites/${id}`);
      } else {
        await api.post(`/favorites/${id}`);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["favorites", user?.id] });
      qc.invalidateQueries({ queryKey: ["userFavorites", user?.id] });
    },
  });

  if (isLoading || !room) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const images = getImages(room);

  const handleToggleFav = () => {
    if (!user) {
      Alert.alert("Sign In Required", "You need to sign in to save favorite rooms.", [
        { text: "Cancel", style: "cancel" },
        { text: "Sign In", onPress: () => nav.navigate("Auth") },
      ]);
      return;
    }
    toggleFav.mutate();
  };

  const handleCall = () => {
    if (!user) {
      Alert.alert("Sign In Required", "You need to sign in to contact the owner.", [
        { text: "Cancel", style: "cancel" },
        { text: "Sign In", onPress: () => nav.navigate("Auth") },
      ]);
      return;
    }
    if (room.ownerPhone) Linking.openURL(`tel:${room.ownerPhone}`);
  };

  const handleStartChat = async () => {
    if (!user) {
      nav.navigate("Auth");
      return;
    }
    if (user.id === room.owner_id) {
      Alert.alert("Own Property", "This is your own listing.");
      return;
    }
    setStartingChat(true);
    try {
      const conversationId = await fetchOrCreateConversation({
        roomId: room.id,
        renterId: user.id,
        ownerId: room.owner_id,
      });
      nav.navigate("Chat", {
        conversationId,
        propertyTitle: room.title,
        otherUserName: room.ownerName ?? "Landlord",
      });
    } catch (e: any) {
      Alert.alert("Chat Error", e.message ?? "Could not open chat.");
    } finally {
      setStartingChat(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${room.title} on Betkiray! ${Number(room.price).toLocaleString()} ETB/mo in ${room.area}, ${room.city}`,
      });
    } catch {
      Alert.alert("Share failed");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 110 }}>
        {/* Photo Gallery Carousel */}
        <View style={{ position: "relative" }}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => setIdx(Math.round(e.nativeEvent.contentOffset.x / width))}
          >
            {images.map((img) => (
              <Image key={img.id} source={{ uri: img.url }} style={{ width, height: 280 }} resizeMode="cover" />
            ))}
          </ScrollView>

          {/* Photo Counter Overlay */}
          <View style={styles.galleryTag}>
            <MaterialCommunityIcons name="camera" size={13} color={colors.white} />
            <Text style={styles.galleryTagText}>
              {idx + 1} / {images.length}
            </Text>
          </View>

          {/* Pagination Dots */}
          <View style={styles.dotsRow}>
            {images.map((_, i) => (
              <View key={i} style={[styles.dot, i === idx && styles.dotActive]} />
            ))}
          </View>
        </View>

        {/* Content Body */}
        <View style={styles.body}>
          {/* Title & Trust Header */}
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{room.title}</Text>
              <View style={styles.locationRow}>
                <MaterialCommunityIcons name="map-marker-outline" size={16} color={colors.primary} />
                <Text style={styles.locationText}>{room.area}, {room.city}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={handleToggleFav} style={[styles.favBtn, fav && styles.favBtnActive]}>
              <MaterialCommunityIcons name={fav ? "heart" : "heart-outline"} size={24} color={fav ? colors.white : colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Price & Verified Status */}
          <View style={styles.priceContainer}>
            <View>
              <Text style={styles.price}>{Number(room.price).toLocaleString()} <Text style={styles.priceUnit}>ETB / Month</Text></Text>
              <Text style={styles.availableBadge}>Available for Rent</Text>
            </View>
            <VerifiedBadge type="property" />
          </View>

          {/* Specification Grid */}
          <View style={styles.specGrid}>
            <SpecCard icon="ruler-square" value={`${room.size || 0} m²`} label="Area Size" />
            <SpecCard icon="bed-outline" value={`${room.rooms_count}`} label="Bedrooms" />
            <SpecCard icon="shower-head" value={`${room.bathrooms}`} label="Bathrooms" />
          </View>

          {/* Description Section */}
          <Text style={styles.sectionHeader}>Property Description</Text>
          <Text style={styles.descriptionText}>{room.description}</Text>

          {/* Facilities & Amenities */}
          {!!room.facilities?.length && (
            <>
              <Text style={styles.sectionHeader}>Amenities & Features</Text>
              <View style={styles.amenitiesWrap}>
                {room.facilities.map((f) => (
                  <View key={f} style={styles.amenityChip}>
                    <MaterialCommunityIcons name="check-circle-outline" size={16} color={colors.primary} />
                    <Text style={styles.amenityText}>{f}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Landlord / Owner Info Box */}
          <Text style={styles.sectionHeader}>Landlord & Verification</Text>
          <View style={styles.ownerBox}>
            <View style={styles.ownerAvatar}>
              <MaterialCommunityIcons name="account" size={32} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text style={styles.ownerName}>{room.ownerName ?? "Verified Landlord"}</Text>
                <VerifiedBadge type="owner" small />
              </View>
              <Text style={styles.ownerMeta}>Active Landlord on Betkiray</Text>

              {room.ownerPhone && (
                <TouchableOpacity onPress={handleCall} style={styles.contactRow}>
                  <MaterialCommunityIcons name="phone" size={14} color={colors.primary} />
                  <Text style={styles.contactText}>{user ? room.ownerPhone : "Sign in to view phone"}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Action Row & Flag Listing */}
          <View style={styles.secondaryActionsRow}>
            <TouchableOpacity onPress={handleStartChat} style={styles.actionBtn}>
              <MaterialCommunityIcons name="message-text-outline" size={18} color={colors.primary} />
              <Text style={[styles.actionBtnText, { color: colors.primary }]}>Message Landlord</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleShare} style={styles.actionBtn}>
              <MaterialCommunityIcons name="share-variant-outline" size={18} color={colors.text} />
              <Text style={styles.actionBtnText}>Share</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setReportModalVisible(true)} style={styles.actionBtn}>
              <MaterialCommunityIcons name="flag-outline" size={18} color={colors.danger} />
              <Text style={[styles.actionBtnText, { color: colors.danger }]}>Report</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Floating Bottom Sticky Action Bar */}
      <View style={styles.stickyBottomBar}>
        <Button
          title="Schedule Tour"
          variant="outline"
          onPress={() => {
            if (!user) nav.navigate("Auth");
            else setScheduleModalVisible(true);
          }}
          icon={<MaterialCommunityIcons name="calendar-clock" size={18} color={colors.primary} />}
          style={{ flex: 1 }}
        />
        <Button
          title={user ? "Call Landlord" : "Sign In to Call"}
          onPress={handleCall}
          icon={<MaterialCommunityIcons name="phone" size={18} color={colors.white} />}
          style={{ flex: 1.2 }}
        />
      </View>

      {/* Schedule Viewing Modal Overlay */}
      <ScheduleViewingModal
        visible={scheduleModalVisible}
        onClose={() => setScheduleModalVisible(false)}
        room={room}
      />

      {/* Report Listing Modal Overlay */}
      <ReportModal
        visible={reportModalVisible}
        onClose={() => setReportModalVisible(false)}
        room={room}
      />
    </View>
  );
};

const SpecCard = ({ icon, value, label }: { icon: any; value: string; label: string }) => (
  <View style={styles.specCard}>
    <MaterialCommunityIcons name={icon} size={22} color={colors.primary} />
    <Text style={styles.specValue}>{value}</Text>
    <Text style={styles.specLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
  galleryTag: {
    position: "absolute",
    bottom: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  galleryTagText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
  },
  dotsRow: {
    position: "absolute",
    bottom: 14,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
  },
  dotActive: {
    backgroundColor: colors.white,
    width: 18,
  },
  body: {
    padding: 16,
    gap: 14,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  locationText: {
    fontSize: 14,
    color: colors.muted,
    fontWeight: "600",
  },
  favBtn: {
    padding: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  favBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  priceContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    padding: 14,
    borderRadius: 14,
  },
  price: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.primaryDark,
  },
  priceUnit: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
  },
  availableBadge: {
    fontSize: 12,
    color: colors.success,
    fontWeight: "700",
    marginTop: 2,
  },
  specGrid: {
    flexDirection: "row",
    gap: 10,
  },
  specCard: {
    flex: 1,
    backgroundColor: colors.white,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    gap: 2,
  },
  specValue: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.text,
  },
  specLabel: {
    fontSize: 11,
    color: colors.muted,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    marginTop: 6,
  },
  descriptionText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 22,
  },
  amenitiesWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  amenityChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  amenityText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  ownerBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ownerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  ownerName: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  ownerMeta: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
  },
  contactText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary,
  },
  secondaryActionsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: colors.border,
    marginTop: 10,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  stickyBottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    flexDirection: "row",
    padding: 14,
    gap: 10,
    borderTopWidth: 1,
    borderColor: colors.border,
    elevation: 10,
  },
});

export default RoomDetailScreen;
