import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";

type Props = {
  type?: "property" | "owner";
  small?: boolean;
};

export const VerifiedBadge: React.FC<Props> = ({ type = "property", small }) => {
  return (
    <View style={[styles.badge, small && styles.badgeSmall]}>
      <MaterialCommunityIcons name="shield-check" size={small ? 12 : 14} color={colors.white} />
      <Text style={[styles.text, small && styles.textSmall]}>
        {type === "owner" ? "Verified Owner" : "Verified"}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.success,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  badgeSmall: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  text: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  textSmall: {
    fontSize: 10,
  },
});

export default VerifiedBadge;
