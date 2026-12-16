import React from "react";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { colors } from "../theme/colors";

type Props = TextInputProps & { label?: string; error?: string };

const Field: React.FC<Props> = ({ label, error, style, ...props }) => (
  <View style={{ gap: 6 }}>
    {label ? <Text style={styles.label}>{label}</Text> : null}
    <TextInput
      placeholderTextColor={colors.muted}
      style={[styles.input, error ? { borderColor: colors.danger } : null, style]}
      {...props}
    />
    {error ? <Text style={styles.error}>{error}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  label: { fontSize: 13, color: colors.text, fontWeight: "600" },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12,
    backgroundColor: colors.white, color: colors.text, fontSize: 15,
  },
  error: { color: colors.danger, fontSize: 12 },
});

export default Field;
