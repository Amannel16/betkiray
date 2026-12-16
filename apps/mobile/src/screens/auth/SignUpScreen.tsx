import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth, type Role } from "../../context/AuthContext";
import Field from "../../components/Field";
import Button from "../../components/Button";
import { colors } from "../../theme/colors";

const SignUpScreen: React.FC<{ onSwitch: () => void }> = ({ onSwitch }) => {
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("renter");
  const [referral, setReferral] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name || !email || !password || (role === "owner" && !phone.trim())) {
      Alert.alert("Missing info", role === "owner" && !phone.trim()
        ? "Contact phone is required for owners"
        : "Name, email and password are required");
      return;
    }
    setLoading(true);
    const { error } = await signUp({ email: email.trim(), password, name: name.trim(), phone: phone.trim() || undefined, role, referralCode: referral.trim() || undefined });
    setLoading(false);
    if (error) Alert.alert("Sign up failed", error);
    else Alert.alert("Almost there", "Your account is pending admin approval.");
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Create account</Text>
        <View style={styles.card}>
          <Field label="Full name" value={name} onChangeText={setName} />
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          <Field label={role === "owner" ? "Contact phone (required)" : "Phone (optional)"} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry />
          <Field label="Referral code (optional)" value={referral} onChangeText={setReferral} autoCapitalize="characters" />

          <Text style={styles.label}>I want to</Text>
          <View style={styles.roleRow}>
            {(["renter", "owner"] as Role[]).map((r) => (
              <TouchableOpacity key={r} onPress={() => setRole(r)} style={[styles.roleChip, role === r && styles.roleChipActive]}>
                <Text style={[styles.roleText, role === r && { color: colors.white }]}>{r === "renter" ? "Rent a room" : "List rooms"}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button title="Create account" onPress={submit} loading={loading} />
          <TouchableOpacity onPress={onSwitch}><Text style={styles.link}>Have an account? Sign in</Text></TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  wrap: { padding: 24, gap: 16, backgroundColor: colors.bg, flexGrow: 1 },
  title: { fontSize: 28, fontWeight: "800", color: colors.primary, textAlign: "center", marginTop: 20 },
  card: { backgroundColor: colors.white, padding: 20, borderRadius: 16, gap: 12, borderWidth: 1, borderColor: colors.border },
  label: { fontSize: 13, color: colors.text, fontWeight: "600" },
  roleRow: { flexDirection: "row", gap: 8 },
  roleChip: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, alignItems: "center", backgroundColor: colors.white },
  roleChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  roleText: { fontWeight: "600", color: colors.text },
  link: { color: colors.primary, textAlign: "center", marginTop: 8, fontWeight: "600" },
});

export default SignUpScreen;
