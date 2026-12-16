import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import RoomsScreen from "../screens/main/RoomsScreen";
import RoomDetailScreen from "../screens/main/RoomDetailScreen";
import FavoritesScreen from "../screens/main/FavoritesScreen";
import NotificationsScreen from "../screens/main/NotificationsScreen";
import ProfileScreen from "../screens/main/ProfileScreen";
import ViewingRequestsScreen from "../screens/main/ViewingRequestsScreen";
import MessagesScreen from "../screens/main/MessagesScreen";
import ChatScreen from "../screens/main/ChatScreen";
import OwnerRoomsScreen from "../screens/owner/OwnerRoomsScreen";
import RoomFormScreen from "../screens/owner/RoomFormScreen";
import AdminStatsScreen from "../screens/admin/AdminStatsScreen";
import AdminUsersScreen from "../screens/admin/AdminUsersScreen";
import AdminRoomsScreen from "../screens/admin/AdminRoomsScreen";
import AdminReportsScreen from "../screens/admin/AdminReportsScreen";
import { RoommatesScreen } from "../screens/roommates/RoommatesScreen";
import { RoommateDetailScreen } from "../screens/roommates/RoommateDetailScreen";
import { CreateRoommateScreen } from "../screens/roommates/CreateRoommateScreen";
import { MyRoommateDashboardScreen } from "../screens/roommates/MyRoommateDashboardScreen";
import { AdminRoommatesScreen } from "../screens/admin/AdminRoommatesScreen";

import { colors } from "../theme/colors";
import { useAuth } from "../context/AuthContext";
import AuthGate from "../screens/auth/AuthGate";
import type { AdminTabsParamList, OwnerStackParamList, RoomsStackParamList, RoommatesStackParamList } from "./types";
import { useTranslation } from "react-i18next";

const headerStyle = {
  headerStyle: { backgroundColor: colors.primary },
  headerTintColor: colors.white,
  headerTitleStyle: { fontWeight: "700" as const },
};

const RoomsStackNav = createNativeStackNavigator<RoomsStackParamList>();
const RoomsStack = () => (
  <RoomsStackNav.Navigator screenOptions={headerStyle}>
    <RoomsStackNav.Screen name="RoomsList" component={RoomsScreen} options={{ headerShown: false }} />
    <RoomsStackNav.Screen name="RoomDetail" component={RoomDetailScreen} options={({ route }) => ({ title: route.params.title })} />
    <RoomsStackNav.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params.otherUserName ?? "Chat" })} />
    <RoomsStackNav.Screen name="Notifications" component={NotificationsScreen} options={{ title: "Notifications" }} />
  </RoomsStackNav.Navigator>
);

const OwnerStackNav = createNativeStackNavigator<OwnerStackParamList>();
const OwnerStack = () => (
  <OwnerStackNav.Navigator screenOptions={headerStyle}>
    <OwnerStackNav.Screen name="OwnerList" component={OwnerRoomsScreen} options={{ title: "My Listings" }} />
    <OwnerStackNav.Screen name="RoomForm" component={RoomFormScreen} options={({ route }) => ({ title: route.params?.id ? "Edit Listing" : "Post Listing" })} />
  </OwnerStackNav.Navigator>
);

const RoommatesStackNav = createNativeStackNavigator<RoommatesStackParamList>();
const RoommatesStack = () => (
  <RoommatesStackNav.Navigator screenOptions={headerStyle}>
    <RoommatesStackNav.Screen name="RoommatesList" component={RoommatesScreen} options={{ headerShown: false }} />
    <RoommatesStackNav.Screen
      name="RoommateDetail"
      component={RoommateDetailScreen}
      options={({ route }: any) => ({ title: route.params?.title ?? "Roommate Listing" })}
    />
    <RoommatesStackNav.Screen
      name="CreateRoommate"
      component={CreateRoommateScreen}
      options={{ title: "Post Roommate Listing" }}
    />
    <RoommatesStackNav.Screen
      name="MyRoommateDashboard"
      component={MyRoommateDashboardScreen}
      options={{ title: "My Roommate Dashboard" }}
    />
  </RoommatesStackNav.Navigator>
);

const AdminTabsNav = createBottomTabNavigator<AdminTabsParamList>();
const AdminStack = () => (
  <AdminTabsNav.Navigator
    screenOptions={({ route }) => ({
      ...headerStyle,
      tabBarShowLabel: false,
      tabBarLabel: () => null,
      tabBarActiveTintColor: colors.primary,
      tabBarActiveBackgroundColor: colors.accentLight,
      tabBarInactiveTintColor: colors.muted,
      tabBarStyle: {
        height: 56,
        paddingTop: 6,
        paddingBottom: 6,
        backgroundColor: colors.card,
        borderTopWidth: 1,
        borderTopColor: colors.border,
      },
      tabBarIcon: ({ color, focused }) => {
        const map: Record<string, any> = {
          AdminStats: focused ? "chart-box" : "chart-box-outline",
          AdminUsers: focused ? "account-group" : "account-group-outline",
          AdminRooms: focused ? "home-city" : "home-city-outline",
          AdminReports: focused ? "flag" : "flag-outline",
        };
        return <MaterialCommunityIcons name={map[route.name] ?? "shield"} size={24} color={color} />;
      },
    })}
  >
    <AdminTabsNav.Screen name="AdminStats" component={AdminStatsScreen} options={{ title: "Admin • Metrics" }} />
    <AdminTabsNav.Screen name="AdminUsers" component={AdminUsersScreen} options={{ title: "Admin • Users" }} />
    <AdminTabsNav.Screen name="AdminRooms" component={AdminRoomsScreen} options={{ title: "Admin • Listings" }} />
    <AdminTabsNav.Screen name="AdminReports" component={AdminReportsScreen} options={{ title: "Admin • Reports" }} />
  </AdminTabsNav.Navigator>
);

const Tabs = createBottomTabNavigator();

const AppTabs: React.FC = () => {
  const { t } = useTranslation();
  const { role } = useAuth();
  const isOwnerOrAdmin = role === "owner" || role === "admin";
  const isAdmin = role === "admin";

  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarLabel: () => null,
        tabBarActiveTintColor: colors.primary,
        tabBarActiveBackgroundColor: colors.accentLight,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          height: 60,
          paddingTop: 8,
          paddingBottom: 8,
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        },
        tabBarIcon: ({ color, focused }) => {
          const map: Record<string, any> = {
            Explore: focused ? "compass" : "compass-outline",
            Roommates: focused ? "account-group" : "account-group-outline",
            Favorites: focused ? "heart" : "heart-outline",
            Viewings: focused ? "calendar-clock" : "calendar-clock-outline",
            Messages: focused ? "message-text" : "message-text-outline",
            Owner: focused ? "briefcase" : "briefcase-outline",
            Admin: focused ? "shield-crown" : "shield-crown-outline",
            Profile: focused ? "account" : "account-outline",
          };
          return <MaterialCommunityIcons name={map[route.name] ?? "home"} size={26} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="Explore" component={RoomsStack} />
      <Tabs.Screen name="Roommates" component={RoommatesStack} options={{ title: t("tabs.roommates", "Roommates") }} />
      <Tabs.Screen name="Favorites" component={FavoritesScreen} options={{ headerShown: true, ...headerStyle, title: "Favorites" }} />
      <Tabs.Screen name="Viewings" component={ViewingRequestsScreen} options={{ headerShown: true, ...headerStyle, title: "Viewing Tours" }} />
      <Tabs.Screen name="Messages" component={MessagesScreen} options={{ headerShown: true, ...headerStyle, title: "In-App Messages" }} />
      {isOwnerOrAdmin && <Tabs.Screen name="Owner" component={OwnerStack} />}
      {isAdmin && <Tabs.Screen name="Admin" component={AdminStack} />}
      <Tabs.Screen name="Profile" component={ProfileScreen} options={{ headerShown: true, ...headerStyle, title: "Profile" }} />
    </Tabs.Navigator>
  );
};

const RootStack = createNativeStackNavigator();

const RootNavigator = () => {
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      <RootStack.Screen name="MainTabs" component={AppTabs} />
      <RootStack.Screen name="ViewingRequests" component={ViewingRequestsScreen} options={{ headerShown: true, ...headerStyle, title: "Viewing Tours" }} />
      <RootStack.Screen name="Messages" component={MessagesScreen} options={{ headerShown: true, ...headerStyle, title: "In-App Messages" }} />
      <RootStack.Screen name="Notifications" component={NotificationsScreen} options={{ headerShown: true, ...headerStyle, title: "Notifications" }} />
      <RootStack.Screen name="Chat" component={ChatScreen} options={({ route }: any) => ({ headerShown: true, ...headerStyle, title: route.params?.otherUserName ?? "Chat" })} />
      <RootStack.Screen
        name="CreateRoommate"
        component={CreateRoommateScreen}
        options={{ headerShown: true, ...headerStyle, title: "Post Roommate Listing" }}
      />
      <RootStack.Screen
        name="MyRoommateDashboard"
        component={MyRoommateDashboardScreen}
        options={{ headerShown: true, ...headerStyle, title: "My Roommate Dashboard" }}
      />
      <RootStack.Screen
        name="Auth"
        component={AuthGate}
        options={{
          presentation: "modal",
          headerShown: true,
          title: "Sign In to Betkiray",
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.white,
          headerTitleStyle: { fontWeight: "700" },
        }}
      />
    </RootStack.Navigator>
  );
};

export default RootNavigator;
