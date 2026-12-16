import React, { useState } from "react";
import { Alert, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Room } from "../lib/rooms";
import { colors } from "../theme/colors";
import Button from "./Button";
import { useAuth } from "../context/AuthContext";
import { createViewingRequest } from "../lib/rooms";

type Props = {
  visible: boolean;
  onClose: () => void;
  room: Room;
  onSuccess?: () => void;
};

export const ScheduleViewingModal: React.FC<Props> = ({
  visible,
  onClose,
  room,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [selectedDay, setSelectedDay] = useState("Tomorrow");
  const [selectedTime, setSelectedTime] = useState("Morning (10:00 AM)");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const DAYS = ["Today", "Tomorrow", "In 2 Days", "This Weekend"];
  const TIMES = ["Morning (10:00 AM)", "Afternoon (2:00 PM)", "Evening (5:00 PM)"];

  const handleSchedule = async () => {
    if (!user) {
      Alert.alert("Sign In Required", "Please sign in to schedule a viewing tour.");
      return;
    }
    setLoading(true);
    try {
      await createViewingRequest({
        userId: user.id,
        roomId: room.id,
        requestedDate: selectedDay,
        requestedTime: selectedTime,
        message: message.trim() || undefined,
      });
      Alert.alert(
        "Viewing Request Sent! 🎉",
        `Your tour request for ${room.title} on ${selectedDay} (${selectedTime}) has been sent to the landlord.`,
        [{ text: "OK", onPress: () => { onClose(); onSuccess?.(); } }]
      );
    } catch (e: any) {
      Alert.alert("Request Failed", e.message ?? "Could not send viewing request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <MaterialCommunityIcons name="calendar-clock" size={24} color={colors.primary} />
              <Text style={styles.title}>Schedule Property Viewing</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <MaterialCommunityIcons name="close" size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Property Summary */}
          <View style={styles.propertyBox}>
            <Text style={styles.roomTitle} numberOfLines={1}>{room.title}</Text>
            <Text style={styles.roomSub}>{room.area}, {room.city} • {Number(room.price).toLocaleString()} Birr/mo</Text>
          </View>

          {/* Date Picker Chips */}
          <Text style={styles.sectionLabel}>Preferred Day</Text>
          <View style={styles.chipGrid}>
            {DAYS.map((day) => (
              <TouchableOpacity
                key={day}
                onPress={() => setSelectedDay(day)}
                style={[styles.chip, selectedDay === day && styles.chipActive]}
              >
                <Text style={[styles.chipText, selectedDay === day && styles.chipTextActive]}>{day}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Time Slot Chips */}
          <Text style={styles.sectionLabel}>Preferred Time Slot</Text>
          <View style={styles.chipGrid}>
            {TIMES.map((time) => (
              <TouchableOpacity
                key={time}
                onPress={() => setSelectedTime(time)}
                style={[styles.chip, selectedTime === time && styles.chipActive]}
              >
                <Text style={[styles.chipText, selectedTime === time && styles.chipTextActive]}>{time}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Message Note */}
          <Text style={styles.sectionLabel}>Note for Landlord (Optional)</Text>
          <TextInput
            placeholder="e.g. I am looking to move in by next week..."
            placeholderTextColor={colors.muted}
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={3}
            style={styles.messageInput}
          />

          {/* Submit Action */}
          <Button
            title={loading ? "Sending Request..." : "Confirm Viewing Request"}
            onPress={handleSchedule}
            loading={loading}
            icon={<MaterialCommunityIcons name="send" size={18} color={colors.white} />}
            style={{ marginTop: 16 }}
          />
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
    padding: 20,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  propertyBox: {
    backgroundColor: colors.bg,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roomTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  roomSub: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    marginTop: 4,
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text,
  },
  chipTextActive: {
    color: colors.white,
  },
  messageInput: {
    backgroundColor: colors.bg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
    fontSize: 13,
    color: colors.text,
    textAlignVertical: "top",
    height: 70,
  },
});

export default ScheduleViewingModal;
