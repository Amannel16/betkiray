import React, { useState } from "react";
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../../context/AuthContext";
import Field from "../../components/Field";
import Button from "../../components/Button";
import { colors } from "../../theme/colors";

const logoAsset = require("../../../assets/BetKiray-Logo.png");

const SignInScreen: React.FC<{ onSwitch: () => void }> = ({ onSwitch }) => {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    const { error } = await signIn(email.trim(), password);
    setLoading(false);
    if (error) Alert.alert("Sign in failed", error);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        <View style={styles.logoWrap}>
          <View style={styles.logoBadge}>
            <Image source={logoAsset} style={{ width: 52, height: 52 }} resizeMode="contain" />
          </View>
          <Text style={styles.title}>Betkiray</Text>
          <Text style={styles.subtitle}>Find your next home in Ethiopia</Text>
        </View>

        <View style={styles.card}>
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry />
          <Button title="Sign In" onPress={submit} loading={loading} />
          <TouchableOpacity onPress={onSwitch}><Text style={styles.link}>New here? Create an account</Text></TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  wrap: { padding: 24, gap: 16, backgroundColor: colors.bg, flexGrow: 1, justifyContent: "center" },
  logoWrap: { alignItems: "center", gap: 4, marginBottom: 8 },
  logoBadge: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: 8,
  },
  title: { fontSize: 32, fontWeight: "800", color: colors.primary, textAlign: "center" },
  subtitle: { textAlign: "center", color: colors.muted, marginBottom: 12 },
  card: { backgroundColor: colors.white, padding: 20, borderRadius: 16, gap: 12, borderWidth: 1, borderColor: colors.border },
  link: { color: colors.primary, textAlign: "center", marginTop: 8, fontWeight: "600" },
});

export default SignInScreen;
