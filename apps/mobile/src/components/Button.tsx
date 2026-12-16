import React from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from "react-native";
import { colors } from "../theme/colors";

type Props = {
  onPress?: () => void;
  title: string;
  loading?: boolean;
  variant?: "primary" | "outline" | "danger" | "ghost" | "secondary";
  icon?: React.ReactNode;
  disabled?: boolean;
  small?: boolean;
  style?: ViewStyle;
};

const Button: React.FC<Props> = ({
  onPress,
  title,
  loading,
  variant = "primary",
  icon,
  disabled,
  small,
  style,
}) => {
  const isOutline = variant === "outline";
  const isDanger = variant === "danger";
  const isGhost = variant === "ghost";
  const isSecondary = variant === "secondary";

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled || loading), busy: Boolean(loading) }}
      disabled={loading || disabled}
      style={[
        styles.base,
        small && styles.small,
        isOutline && styles.outline,
        isDanger && styles.danger,
        isGhost && styles.ghost,
        isSecondary && styles.secondary,
        (disabled || loading) && { opacity: 0.6 },
        style,
      ]}
    >
      <View style={styles.row}>
        {loading ? (
          <ActivityIndicator color={isOutline || isGhost ? colors.primary : isSecondary ? colors.text : colors.white} size={small ? "small" : "small"} />
        ) : (
          <>
            {icon}
            <Text
              style={[
                styles.text,
                (isOutline || isGhost) && { color: colors.primary },
                isDanger && { color: colors.white },
                isSecondary && { color: colors.text },
                small && { fontSize: 13 },
              ]}
            >
              {title}
            </Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  small: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    elevation: 0,
    shadowOpacity: 0,
  },
  outline: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.primary,
    elevation: 0,
    shadowOpacity: 0,
  },
  ghost: {
    backgroundColor: "transparent",
    elevation: 0,
    shadowOpacity: 0,
  },
  secondary: {
    backgroundColor: colors.accent,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 0,
    shadowOpacity: 0,
  },
  danger: {
    backgroundColor: colors.danger,
    shadowColor: colors.danger,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  text: {
    color: colors.white,
    fontWeight: "700",
    fontSize: 15,
  },
});

export default Button;
