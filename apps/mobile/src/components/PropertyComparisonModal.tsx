import React from "react";
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Room } from "../lib/rooms";
import { colors } from "../theme/colors";
import Button from "./Button";

type Props = {
  visible: boolean;
  onClose: () => void;
  rooms: Room[];
  onRemoveRoom: (id: string) => void;
  onSelectRoom?: (id: string) => void;
};

export const PropertyComparisonModal: React.FC<Props> = ({
  visible,
  onClose,
  rooms,
  onRemoveRoom,
  onSelectRoom,
}) => {
  if (rooms.length === 0) return null;

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <MaterialCommunityIcons name="swap-horizontal-bold" size={24} color={colors.primary} />
              <Text style={styles.headerTitle}>Compare Properties ({rooms.length})</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <MaterialCommunityIcons name="close" size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Comparison Table */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
            <View style={{ flexDirection: "row", gap: 12 }}>
              {/* Feature labels column */}
              <View style={styles.labelCol}>
                <View style={styles.headerCell}><Text style={styles.labelHeaderTitle}>Features</Text></View>
                <View style={styles.cell}><Text style={styles.labelText}>Price / Mo</Text></View>
                <View style={styles.cell}><Text style={styles.labelText}>Location</Text></View>
                <View style={styles.cell}><Text style={styles.labelText}>Size ($m^2$)</Text></View>
                <View style={styles.cell}><Text style={styles.labelText}>Bedrooms</Text></View>
                <View style={styles.cell}><Text style={styles.labelText}>Bathrooms</Text></View>
                <View style={styles.cell}><Text style={styles.labelText}>Amenities</Text></View>
                <View style={styles.cell}><Text style={styles.labelText}>Verified</Text></View>
              </View>

              {/* Property columns */}
              {rooms.map((room) => (
                <View key={room.id} style={styles.roomCol}>
                  <View style={styles.headerCell}>
                    <TouchableOpacity
                      onPress={() => onRemoveRoom(room.id)}
                      style={styles.removeBtn}
                    >
                      <MaterialCommunityIcons name="close-circle" size={18} color={colors.danger} />
                    </TouchableOpacity>
                    <Text style={styles.roomTitle} numberOfLines={2}>{room.title}</Text>
                  </View>
                  <View style={styles.cell}>
                    <Text style={styles.valPrice}>{Number(room.price).toLocaleString()} ETB</Text>
                  </View>
                  <View style={styles.cell}>
                    <Text style={styles.valText} numberOfLines={1}>{room.area}, {room.city}</Text>
                  </View>
                  <View style={styles.cell}>
                    <Text style={styles.valText}>{room.size ?? "—"} $m^2$</Text>
                  </View>
                  <View style={styles.cell}>
                    <Text style={styles.valText}>{room.rooms_count}</Text>
                  </View>
                  <View style={styles.cell}>
                    <Text style={styles.valText}>{room.bathrooms}</Text>
                  </View>
                  <View style={styles.cell}>
                    <Text style={styles.valText} numberOfLines={2}>
                      {(room.facilities ?? []).join(", ") || "None"}
                    </Text>
                  </View>
                  <View style={styles.cell}>
                    <MaterialCommunityIcons
                      name={room.status === "approved" ? "check-circle" : "clock"}
                      size={18}
                      color={room.status === "approved" ? colors.success : colors.warning}
                    />
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <Button title="Close Comparison" variant="outline" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  container: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "85%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  closeBtn: {
    padding: 4,
  },
  labelCol: {
    width: 110,
    backgroundColor: colors.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roomCol: {
    width: 160,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerCell: {
    height: 60,
    padding: 8,
    justifyContent: "center",
    borderBottomWidth: 1,
    borderColor: colors.border,
    position: "relative",
  },
  cell: {
    height: 48,
    paddingHorizontal: 8,
    justifyContent: "center",
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  labelHeaderTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.muted,
  },
  labelText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
  },
  roomTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    paddingRight: 16,
  },
  valPrice: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.primary,
  },
  valText: {
    fontSize: 12,
    color: colors.text,
  },
  removeBtn: {
    position: "absolute",
    top: 4,
    right: 4,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
});

export default PropertyComparisonModal;
