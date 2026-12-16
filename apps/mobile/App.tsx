import "react-native-url-polyfill/auto";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, Text, View } from "react-native";
import { NavigationContainer, DefaultTheme, LinkingOptions } from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider, useAuth } from "./src/context/AuthContext";
import RootNavigator from "./src/navigation/AppTabs";
import { colors } from "./src/theme/colors";
import { initI18n } from "./src/i18n";

const navigationTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: colors.primary, background: colors.bg,
    card: colors.card, text: colors.text, border: colors.border, notification: colors.danger },
};

const queryClient = new QueryClient();

const linking: LinkingOptions<any> = {
  prefixes: ["betkiray://", "https://betkiray.com", "yegnabet://", "https://yegnabet.com"],
  config: {
    screens: {
      MainTabs: {
        screens: {
          Explore: {
            screens: {
              RoomsList: "rooms",
              RoomDetail: "rooms/:id",
            },
          },
          Favorites: "favorites",
          Viewings: "viewings",
          Messages: "messages",
          Profile: "profile",
        },
      },
      Auth: "auth",
    },
  },
};

// Require logo asset at module load time so Metro bundler includes it
const logoAsset = require("./assets/BetKiray-Logo.png");

const SplashView: React.FC = () => (
  <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg, gap: 14 }}>
    <View style={{ width: 84, height: 84, borderRadius: 20, backgroundColor: colors.white, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border, elevation: 3 }}>
      <Image source={logoAsset} style={{ width: 64, height: 64 }} resizeMode="contain" />
    </View>
    <View style={{ alignItems: "center", gap: 2 }}>
      <Text style={{ fontSize: 28, fontWeight: "800", color: colors.primary }}>Betkiray</Text>
      <Text style={{ fontSize: 13, color: colors.muted, fontWeight: "600" }}>Ethiopia Rental Marketplace</Text>
    </View>
    <ActivityIndicator color={colors.primary} size="large" style={{ marginTop: 12 }} />
  </View>
);

const Root: React.FC = () => {
  const { loading } = useAuth();
  if (loading) return <SplashView />;
  return <RootNavigator />;
};

export default function App() {
  const [i18nReady, setI18nReady] = useState(false);
  useEffect(() => { initI18n().finally(() => setI18nReady(true)); }, []);
  if (!i18nReady) return <SplashView />;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <NavigationContainer linking={linking} theme={navigationTheme}>
            <Root />
            <StatusBar style="dark" />
          </NavigationContainer>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
