import React from "react";
import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { getImages, Room } from "../lib/rooms";
import VerifiedBadge from "./VerifiedBadge";

type Props = {
  room: Room;
  onPress?: () => void;
  statusBadge?: boolean;
  isFavorite?: boolean;
  onFavoritePress?: () => void;
  isSelectableForCompare?: boolean;
  isCompared?: boolean;
  onCompareToggle?: () => void;
};

export const RoomCard: React.FC<Props> = ({
  room,
  onPress,
  statusBadge,
  isFavorite,
  onFavoritePress,
  isSelectableForCompare,
  isCompared,
  onCompareToggle,
}) => {
  const images = getImages(room);
  const img = images[0];
  const isBoosted = (room as any).is_featured || (room as any).is_boosted;

  return (
    <Pressable onPress={onPress} style={styles.card}>
      {/* Property Image & Badges */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: img.url }} style={styles.image} resizeMode="cover" />

        {/* Top Left Badges */}
        <View style={styles.badgeRow}>
          {isBoosted && (
            <View style={styles.boostBadge}>
              <MaterialCommunityIcons name="lightning-bolt" size={12} color={colors.white} />
              <Text style={[styles.badgeText, { color: colors.text }]}>FEATURED</Text>
            </View>
          )}
          {statusBadge && (
            <View
              style={[
                styles.badge,
                room.status === "approved"
                  ? styles.badgeOk
                  : room.status === "pending"
                  ? styles.badgePending
                  : styles.badgeReject,
              ]}
            >
              <Text style={styles.badgeText}>{room.status}</Text>
            </View>
          )}
          {room.status === "approved" && !statusBadge && <VerifiedBadge small />}
        </View>

        {/* Top Right Actions */}
        <View style={styles.topRightActions}>
          {onFavoritePress && (
            <TouchableOpacity onPress={onFavoritePress} style={styles.iconBtn}>
              <MaterialCommunityIcons
                name={isFavorite ? "heart" : "heart-outline"}
                size={18}
                color={isFavorite ? colors.primary : colors.white}
              />
            </TouchableOpacity>
          )}
          {isSelectableForCompare && onCompareToggle && (
            <TouchableOpacity
              onPress={onCompareToggle}
              style={[styles.iconBtn, isCompared && { backgroundColor: colors.primary }]}
            >
              <MaterialCommunityIcons
                name="swap-horizontal"
                size={18}
                color={isCompared ? colors.white : colors.white}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Photo Count Badge */}
        {images.length > 1 && (
          <View style={styles.photoCountBadge}>
            <MaterialCommunityIcons name="camera" size={12} color={colors.white} />
            <Text style={styles.photoCountText}>{images.length}</Text>
          </View>
        )}
      </View>

      {/* Card Content Body */}
      <View style={styles.body}>
        <View style={styles.titlePriceRow}>
          <Text style={styles.title} numberOfLines={1}>
            {room.title}
          </Text>
        </View>

        <View style={styles.locationRow}>
          <MaterialCommunityIcons name="map-marker-outline" size={14} color={colors.muted} />
          <Text style={styles.muted} numberOfLines={1}>
            {room.area}, {room.city}
          </Text>
        </View>

        {/* Spec Chips */}
        <View style={styles.statsRow}>
          <StatItem icon="ruler-square" label={`${room.size || 0} m²`} />
          <StatItem icon="bed-outline" label={`${room.rooms_count} bed`} />
          <StatItem icon="shower-head" label={`${room.bathrooms} bath`} />
          {room.facilities?.includes("Wifi") && <StatItem icon="wifi" label="Wifi" />}
        </View>

        {/* Price Display */}
        <View style={styles.footerRow}>
          <View style={styles.priceWrap}>
            <Text style={styles.price}>
              {Number(room.price).toLocaleString()}{" "}
              <Text style={styles.priceUnit}>ETB/mo</Text>
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
};

const StatItem = ({ icon, label }: { icon: any; label: string }) => (
  <View style={styles.statItem}>
    <MaterialCommunityIcons name={icon} size={13} color={colors.primary} />
    <Text style={styles.statText}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 3,
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    height: 180,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  badgeRow: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    gap: 6,
  },
  boostBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: colors.gold,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeOk: { backgroundColor: colors.success },
  badgePending: { backgroundColor: colors.warningText },
  badgeReject: { backgroundColor: colors.danger },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: "800", letterSpacing: 0.5 },
  topRightActions: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    gap: 6,
  },
  iconBtn: {
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    borderRadius: 20,
    padding: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  photoCountBadge: {
    position: "absolute",
    bottom: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  photoCountText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  body: {
    padding: 14,
    gap: 6,
  },
  titlePriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    flex: 1,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  muted: {
    color: colors.muted,
    fontSize: 13,
    flexShrink: 1,
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: colors.bg,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  priceWrap: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  price: {
    color: colors.primary,
    fontSize: 19,
    fontWeight: "800",
  },
  priceUnit: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: "600",
  },
});

export default RoomCard;
