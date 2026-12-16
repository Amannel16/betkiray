import React, { useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Room } from "../lib/rooms";
import { colors } from "../theme/colors";
import RoomCard from "./RoomCard";

type Props = {
  rooms: Room[];
  onSelectRoom: (room: Room) => void;
  onFavoritePress?: (roomId: string) => void;
  userFavorites?: string[];
  onClose?: () => void;
};

// Subcity coordinates mapping for Ethiopian rental discovery visualization
const ETHIOPIA_NEIGHBORHOODS: Record<string, { lat: number; lng: number; area: string }> = {
  Bole: { lat: 8.99, lng: 38.78, area: "Bole" },
  Kazanchis: { lat: 9.02, lng: 38.76, area: "Kazanchis" },
  CMC: { lat: 9.01, lng: 38.83, area: "CMC" },
  Sarbet: { lat: 8.98, lng: 38.73, area: "Sarbet" },
  Megenagna: { lat: 9.02, lng: 38.80, area: "Megenagna" },
  Piassa: { lat: 9.03, lng: 38.75, area: "Piassa" },
  "Old Airport": { lat: 8.97, lng: 38.74, area: "Old Airport" },
};

export const PropertyMapOverlay: React.FC<Props> = ({
  rooms,
  onSelectRoom,
  onFavoritePress,
  userFavorites,
  onClose,
}) => {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(rooms[0] ?? null);

  return (
    <View style={styles.container}>
      {/* Interactive Map Visualizer Canvas */}
      <View style={styles.mapCanvas}>
        <View style={styles.mapHeader}>
          <Text style={styles.mapTitle}>Addis Ababa Property Map</Text>
          {onClose && (
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <MaterialCommunityIcons name="close" size={20} color={colors.text} />
            </TouchableOpacity>
          )}
        </View>

        {/* Location Markers */}
        <View style={styles.markersContainer}>
          {rooms.slice(0, 10).map((room, idx) => {
            const isSelected = selectedRoom?.id === room.id;
            return (
              <TouchableOpacity
                key={room.id}
                onPress={() => setSelectedRoom(room)}
                style={[
                  styles.markerPill,
                  isSelected && styles.markerPillSelected,
                  { top: 40 + (idx % 4) * 55, left: 20 + (idx % 3) * 110 },
                ]}
              >
                <MaterialCommunityIcons
                  name="home-variant"
                  size={14}
                  color={isSelected ? colors.white : colors.primary}
                />
                <Text style={[styles.markerPrice, isSelected && styles.markerPriceSelected]}>
                  {Math.round(Number(room.price) / 1000)}k ETB
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Selected Property Preview Cards Carousel */}
      <View style={styles.bottomCardContainer}>
        <FlatList
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          data={rooms}
          keyExtractor={(r) => r.id}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
          renderItem={({ item }) => (
            <View style={styles.cardWrap}>
              <RoomCard
                room={item}
                onPress={() => onSelectRoom(item)}
                isFavorite={!!userFavorites?.includes(item.id)}
                onFavoritePress={onFavoritePress ? () => onFavoritePress(item.id) : undefined}
              />
            </View>
          )}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  mapCanvas: {
    flex: 1,
    backgroundColor: colors.primaryLight,
    position: "relative",
  },
  mapHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  mapTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  closeBtn: {
    padding: 6,
    backgroundColor: colors.white,
    borderRadius: 20,
  },
  markersContainer: {
    flex: 1,
    position: "relative",
  },
  markerPill: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.primary,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  markerPillSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark,
    transform: [{ scale: 1.1 }],
  },
  markerPrice: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.primary,
  },
  markerPriceSelected: {
    color: colors.white,
  },
  bottomCardContainer: {
    paddingVertical: 12,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  cardWrap: {
    width: 320,
  },
});

export default PropertyMapOverlay;
