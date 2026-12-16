import React, { useState } from "react";
import { Alert, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Room, reportPropertyListing } from "../lib/rooms";
import { colors } from "../theme/colors";
import Button from "./Button";
import { useAuth } from "../context/AuthContext";

type Props = {
  visible: boolean;
  onClose: () => void;
  room: Room;
};

export const ReportModal: React.FC<Props> = ({ visible, onClose, room }) => {
  const { user } = useAuth();
  const [selectedReason, setSelectedReason] = useState("Fake Listing / Scam");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);

  const REASONS = [
    "Fake Listing / Scam",
    "Incorrect Price or Info",
    "Property Already Rented",
    "Duplicate Listing",
    "Inappropriate Content",
  ];

  const handleSubmitReport = async () => {
    if (!user) {
      Alert.alert("Sign In Required", "Please sign in to flag a listing.");
      return;
    }

    setLoading(true);
    try {
      await reportPropertyListing({
        userId: user.id,
        roomId: room.id,
        reason: selectedReason,
        details: details.trim() || undefined,
      });
      Alert.alert(
        "Report Submitted",
        "Thank you for keeping Betkiray safe. Our moderation team will investigate this property listing.",
        [{ text: "OK", onPress: onClose }]
      );
    } catch (e: any) {
      Alert.alert("Report Failed", e.message ?? "Could not submit report.");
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
              <MaterialCommunityIcons name="flag" size={22} color={colors.danger} />
              <Text style={styles.title}>Report Listing</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <MaterialCommunityIcons name="close" size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtext}>
            Help us protect the Ethiopian rental community by flagging inaccurate or suspicious listings.
          </Text>

          {/* Reason Selection */}
          <Text style={styles.label}>Select Reason</Text>
          <View style={styles.reasonGrid}>
            {REASONS.map((reason) => (
              <TouchableOpacity
                key={reason}
                onPress={() => setSelectedReason(reason)}
                style={[styles.chip, selectedReason === reason && styles.chipActive]}
              >
                <Text style={[styles.chipText, selectedReason === reason && styles.chipTextActive]}>
                  {reason}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Additional details */}
          <Text style={styles.label}>Additional Explanation (Optional)</Text>
          <TextInput
            placeholder="Provide extra details (e.g. landlord asked for deposit via phone without viewing)..."
            placeholderTextColor={colors.muted}
            value={details}
            onChangeText={setDetails}
            multiline
            numberOfLines={3}
            style={styles.detailsInput}
          />

          <Button
            title={loading ? "Submitting..." : "Submit Report"}
            variant="danger"
            onPress={handleSubmitReport}
            loading={loading}
            icon={<MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.white} />}
            style={{ marginTop: 12 }}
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
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  subtext: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    marginTop: 4,
  },
  reasonGrid: {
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
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text,
  },
  chipTextActive: {
    color: colors.white,
  },
  detailsInput: {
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

export default ReportModal;
