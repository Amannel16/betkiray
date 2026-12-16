import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { fetchApprovedRooms, Room } from "../../lib/rooms";
import RoomCard from "../../components/RoomCard";
import { colors } from "../../theme/colors";
import { useTranslation } from "react-i18next";
import type { RoomsStackParamList } from "../../navigation/types";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Button from "../../components/Button";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";
import PropertyComparisonModal from "../../components/PropertyComparisonModal";
import PropertyMapOverlay from "../../components/PropertyMapOverlay";
import { PropertyCardSkeleton } from "../../components/LoadingSkeleton";

const logoAsset = require("../../../assets/BetKiray-Logo.png");

const RoomsScreen: React.FC = () => {
  const nav = useNavigation<NativeStackNavigationProp<RoomsStackParamList>>();
  const { t } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["rooms"],
    queryFn: fetchApprovedRooms,
  });

  // Query user favorites
  const { data: userFavorites } = useQuery({
    queryKey: ["userFavorites", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const res = await api.get<string[]>("/favorites/ids");
      return (res.data ?? []) as string[];
    },
  });

  // Query unread notifications count
  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["unreadNotificationsCount", user?.id],
    enabled: !!user?.id,
    refetchInterval: 15000,
    queryFn: async () => {
      const res = await api.get<{ notifications: any[]; unreadCount: number }>("/notifications");
      return res.data?.unreadCount ?? 0;
    },
  });

  // Toggle favorite mutation
  const toggleFavMutation = useMutation({
    mutationFn: async ({ roomId, isFavorited }: { roomId: string; isFavorited: boolean }) => {
      if (!user) return;
      if (isFavorited) {
        await api.delete(`/favorites/${roomId}`);
      } else {
        await api.post(`/favorites/${roomId}`);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userFavorites", user?.id] });
      qc.invalidateQueries({ queryKey: ["favorites", user?.id] });
    },
  });

  const handleToggleFav = (roomId: string) => {
    if (!user) {
      Alert.alert("Sign In Required", "You need to sign in to save favorite rooms.", [
        { text: "Cancel", style: "cancel" },
        { text: "Sign In", onPress: () => nav.navigate("Auth" as any) },
      ]);
      return;
    }
    const isFavorited = !!userFavorites?.includes(roomId);
    toggleFavMutation.mutate({ roomId, isFavorited });
  };

  // State Management
  const [q, setQ] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [category, setCategory] = useState<string>("All");
  const [neighborhood, setNeighborhood] = useState<string>("All");
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // Advanced Filters State
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [roomsCount, setRoomsCount] = useState<number | null>(null);
  const [bathrooms, setBathrooms] = useState<number | null>(null);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"recommended" | "price_asc" | "price_desc" | "newest">("recommended");

  // Comparison State
  const [comparedRoomIds, setComparedRoomIds] = useState<string[]>([]);
  const [comparisonModalVisible, setComparisonModalVisible] = useState(false);

  const CATEGORIES = ["All", "Apartment", "Studio", "Villa", "Shared Room", "Commercial"];
  const NEIGHBORHOODS = ["All", "Bole", "Kazanchis", "CMC", "Sarbet", "Megenagna", "Piassa", "Old Airport"];
  const FACILITIES_OPTIONS = ["Wifi", "Parking", "Kitchen", "Shower", "Furnished"];

  const toggleFacility = (facility: string) => {
    setSelectedFacilities((prev) =>
      prev.includes(facility) ? prev.filter((f) => f !== facility) : [...prev, facility]
    );
  };

  const toggleCompareRoom = (id: string) => {
    setComparedRoomIds((prev) => {
      if (prev.includes(id)) return prev.filter((rId) => rId !== id);
      if (prev.length >= 4) {
        Alert.alert("Limit Reached", "You can compare up to 4 properties at once.");
        return prev;
      }
      return [...prev, id];
    });
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (category !== "All") count++;
    if (neighborhood !== "All") count++;
    if (minPrice) count++;
    if (maxPrice) count++;
    if (roomsCount !== null) count++;
    if (bathrooms !== null) count++;
    if (selectedFacilities.length > 0) count++;
    return count;
  }, [category, neighborhood, minPrice, maxPrice, roomsCount, bathrooms, selectedFacilities]);

  // Main Filter & Sort Engine
  const filtered = useMemo(() => {
    let rooms = [...(data ?? [])];

    // Search query
    const s = q.trim().toLowerCase();
    if (s) {
      rooms = rooms.filter((r) =>
        [r.title, r.city, r.area, r.description].some((f) => f?.toLowerCase().includes(s))
      );
    }

    // Category / Rooms shortcut
    if (category !== "All") {
      if (category === "Studio") rooms = rooms.filter((r) => r.rooms_count === 1);
      else if (category === "Apartment") rooms = rooms.filter((r) => r.rooms_count >= 2);
    }

    // Neighborhood filter
    if (neighborhood !== "All") {
      const n = neighborhood.toLowerCase();
      rooms = rooms.filter((r) => r.area?.toLowerCase().includes(n) || r.city?.toLowerCase().includes(n));
    }

    // Price range
    if (minPrice) {
      const min = parseFloat(minPrice);
      if (!isNaN(min)) rooms = rooms.filter((r) => Number(r.price) >= min);
    }
    if (maxPrice) {
      const max = parseFloat(maxPrice);
      if (!isNaN(max)) rooms = rooms.filter((r) => Number(r.price) <= max);
    }

    // Bedrooms & Bathrooms
    if (roomsCount !== null) {
      rooms = roomsCount === 4 ? rooms.filter((r) => r.rooms_count >= 4) : rooms.filter((r) => r.rooms_count === roomsCount);
    }
    if (bathrooms !== null) {
      rooms = bathrooms === 3 ? rooms.filter((r) => r.bathrooms >= 3) : rooms.filter((r) => r.bathrooms === bathrooms);
    }

    // Facilities
    if (selectedFacilities.length > 0) {
      rooms = rooms.filter((r) =>
        selectedFacilities.every((f) =>
          r.facilities?.some((rf) => rf.toLowerCase().includes(f.toLowerCase()))
        )
      );
    }

    // Sorting
    if (sortBy === "price_asc") rooms.sort((a, b) => Number(a.price) - Number(b.price));
    else if (sortBy === "price_desc") rooms.sort((a, b) => Number(b.price) - Number(a.price));
    else if (sortBy === "newest") rooms.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return rooms;
  }, [data, q, category, neighborhood, minPrice, maxPrice, roomsCount, bathrooms, selectedFacilities, sortBy]);

  const resetAllFilters = () => {
    setQ("");
    setCategory("All");
    setNeighborhood("All");
    setMinPrice("");
    setMaxPrice("");
    setRoomsCount(null);
    setBathrooms(null);
    setSelectedFacilities([]);
    setSortBy("recommended");
  };

  const comparedRooms = useMemo(
    () => (data ?? []).filter((r) => comparedRoomIds.includes(r.id)),
    [data, comparedRoomIds]
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Branded Header */}
      <SafeAreaView edges={["top"]} style={styles.customHeader}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBox}>
            <Image source={logoAsset} style={styles.logoImage} resizeMode="contain" />
          </View>
          <View>
            <Text style={styles.brandTitle}>YegnaBet</Text>
            <Text style={styles.brandTitle}>Betkiray</Text>
            <View style={styles.locationBadge}>
              <MaterialCommunityIcons name="map-marker" size={11} color={colors.primary} />
              <Text style={styles.locationText}>Addis Ababa, Ethiopia</Text>
            </View>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity onPress={() => nav.navigate("Notifications")} style={styles.headerIconButton}>
            <MaterialCommunityIcons name={unreadCount > 0 ? "bell-badge" : "bell-outline"} size={22} color={unreadCount > 0 ? colors.primary : colors.text} />
            {unreadCount > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>{unreadCount > 99 ? "99+" : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          {user ? (
            <TouchableOpacity onPress={() => nav.navigate("Profile" as any)} style={styles.headerIconButton}>
              <MaterialCommunityIcons name="account-circle" size={24} color={colors.primary} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => nav.navigate("Auth" as any)} style={styles.signInBadge}>
              <Text style={styles.signInText}>Sign In</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>

      {/* Main View Mode Selector (List vs Map) */}
      {viewMode === "map" ? (
        <PropertyMapOverlay
          rooms={filtered}
          onSelectRoom={(r) => nav.navigate("RoomDetail", { id: r.id, title: r.title })}
          onFavoritePress={handleToggleFav}
          userFavorites={userFavorites}
          onClose={() => setViewMode("list")}
        />
      ) : (
        <FlatList
          data={isLoading ? [1, 2, 3] as any : filtered}
          keyExtractor={(item, index) => (isLoading ? `skel-${index}` : item.id)}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.headerContainer}>
              {/* Search Bar & Filter Button */}
              <View style={styles.searchRow}>
                <View style={styles.searchContainer}>
                  <MaterialCommunityIcons name="magnify" size={20} color={colors.muted} />
                  <TextInput
                    placeholder="Search Bole, Kazanchis, 2 bed, Studio..."
                    placeholderTextColor={colors.muted}
                    value={q}
                    onChangeText={setQ}
                    style={styles.searchInput}
                  />
                  {q.length > 0 && (
                    <TouchableOpacity onPress={() => setQ("")}>
                      <MaterialCommunityIcons name="close-circle" size={16} color={colors.muted} />
                    </TouchableOpacity>
                  )}
                </View>

                <TouchableOpacity onPress={() => setFilterModalVisible(true)} style={styles.filterBtn}>
                  <MaterialCommunityIcons name="tune-variant" size={22} color={colors.white} />
                  {activeFiltersCount > 0 && (
                    <View style={styles.filterBadge}>
                      <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              {/* Property Category Shortcuts */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[styles.categoryPill, category === cat && styles.categoryPillActive]}
                  >
                    <Text style={[styles.categoryPillText, category === cat && styles.categoryPillTextActive]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Popular Neighborhood Quick Pills */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
                {NEIGHBORHOODS.map((nh) => (
                  <TouchableOpacity
                    key={nh}
                    onPress={() => setNeighborhood(nh)}
                    style={[styles.nhPill, neighborhood === nh && styles.nhPillActive]}
                  >
                    <MaterialCommunityIcons
                      name="map-marker-outline"
                      size={12}
                      color={neighborhood === nh ? colors.primary : colors.muted}
                    />
                    <Text style={[styles.nhPillText, neighborhood === nh && styles.nhPillTextActive]}>
                      {nh}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* View Switcher & Sorting Bar */}
              <View style={styles.viewSortBar}>
                <Text style={styles.resultsCount}>
                  {filtered.length} Properties Available
                </Text>

                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <TouchableOpacity
                    onPress={() => setViewMode(viewMode === "list" ? "map" : "list")}
                    style={styles.viewToggleBtn}
                  >
                    <MaterialCommunityIcons
                      name={viewMode === "list" ? "map-outline" : "format-list-bulleted"}
                      size={16}
                      color={colors.primary}
                    />
                    <Text style={styles.viewToggleText}>{viewMode === "list" ? "Map" : "List"}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          }
          renderItem={({ item }) =>
            isLoading ? (
              <PropertyCardSkeleton />
            ) : (
              <RoomCard
                room={item}
                onPress={() => nav.navigate("RoomDetail", { id: item.id, title: item.title })}
                isFavorite={!!userFavorites?.includes(item.id)}
                onFavoritePress={() => handleToggleFav(item.id)}
                isSelectableForCompare
                isCompared={comparedRoomIds.includes(item.id)}
                onCompareToggle={() => toggleCompareRoom(item.id)}
              />
            )
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="home-search-outline" size={64} color={colors.muted} />
              <Text style={styles.emptyTitle}>No Homes Found</Text>
              <Text style={styles.emptySubtitle}>
                No listings match your search criteria. Try expanding your price range or clearing location filters.
              </Text>
              <Button title="Reset All Filters" onPress={resetAllFilters} style={{ marginTop: 16, width: 180 }} />
            </View>
          }
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor={colors.primary} />}
        />
      )}

      {/* Floating Property Comparison Bar */}
      {comparedRoomIds.length > 0 && (
        <View style={styles.comparisonFloatingBar}>
          <Text style={styles.comparisonBarText}>{comparedRoomIds.length} properties selected to compare</Text>
          <TouchableOpacity
            onPress={() => setComparisonModalVisible(true)}
            style={styles.comparisonBarBtn}
          >
            <Text style={styles.comparisonBarBtnText}>Compare Now</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Advanced Filter Modal */}
      <Modal animationType="slide" transparent visible={filterModalVisible} onRequestClose={() => setFilterModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                  <MaterialCommunityIcons name="close" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.modalTitle}>Filter Properties</Text>
                <TouchableOpacity onPress={resetAllFilters}>
                  <Text style={styles.resetText}>Reset</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalScroll} contentContainerStyle={{ paddingBottom: 30 }}>
                {/* Sort By */}
                <Text style={styles.filterLabel}>Sort By</Text>
                <View style={styles.chipRow}>
                  {[
                    { key: "recommended", label: "Recommended" },
                    { key: "newest", label: "Newest First" },
                    { key: "price_asc", label: "Price: Low to High" },
                    { key: "price_desc", label: "Price: High to Low" },
                  ].map((s) => (
                    <TouchableOpacity
                      key={s.key}
                      onPress={() => setSortBy(s.key as any)}
                      style={[styles.modalChip, sortBy === s.key && styles.modalChipActive]}
                    >
                      <Text style={[styles.modalChipText, sortBy === s.key && styles.modalChipTextActive]}>{s.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Price Range */}
                <Text style={styles.filterLabel}>Monthly Budget (ETB)</Text>
                <View style={styles.priceRow}>
                  <TextInput
                    placeholder="Min Price"
                    keyboardType="numeric"
                    value={minPrice}
                    onChangeText={setMinPrice}
                    placeholderTextColor={colors.muted}
                    style={styles.priceInput}
                  />
                  <Text style={{ color: colors.muted }}>to</Text>
                  <TextInput
                    placeholder="Max Price"
                    keyboardType="numeric"
                    value={maxPrice}
                    onChangeText={setMaxPrice}
                    placeholderTextColor={colors.muted}
                    style={styles.priceInput}
                  />
                </View>

                {/* Bedrooms */}
                <Text style={styles.filterLabel}>Bedrooms</Text>
                <View style={styles.chipRow}>
                  {[null, 1, 2, 3, 4].map((num) => (
                    <TouchableOpacity
                      key={num ?? "any"}
                      onPress={() => setRoomsCount(num)}
                      style={[styles.modalChip, roomsCount === num && styles.modalChipActive]}
                    >
                      <Text style={[styles.modalChipText, roomsCount === num && styles.modalChipTextActive]}>
                        {num === null ? "Any" : num === 4 ? "4+" : `${num}`}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Bathrooms */}
                <Text style={styles.filterLabel}>Bathrooms</Text>
                <View style={styles.chipRow}>
                  {[null, 1, 2, 3].map((num) => (
                    <TouchableOpacity
                      key={num ?? "any"}
                      onPress={() => setBathrooms(num)}
                      style={[styles.modalChip, bathrooms === num && styles.modalChipActive]}
                    >
                      <Text style={[styles.modalChipText, bathrooms === num && styles.modalChipTextActive]}>
                        {num === null ? "Any" : num === 3 ? "3+" : `${num}`}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Facilities */}
                <Text style={styles.filterLabel}>Amenities & Features</Text>
                <View style={styles.chipRow}>
                  {FACILITIES_OPTIONS.map((f) => (
                    <TouchableOpacity
                      key={f}
                      onPress={() => toggleFacility(f)}
                      style={[styles.modalChip, selectedFacilities.includes(f) && styles.modalChipActive]}
                    >
                      <Text style={[styles.modalChipText, selectedFacilities.includes(f) && styles.modalChipTextActive]}>{f}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <View style={styles.modalFooter}>
                <Button title={`Show ${filtered.length} Properties`} onPress={() => setFilterModalVisible(false)} />
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Property Comparison Overlay */}
      <PropertyComparisonModal
        visible={comparisonModalVisible}
        onClose={() => setComparisonModalVisible(false)}
        rooms={comparedRooms}
        onRemoveRoom={toggleCompareRoom}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  customHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoImage: {
    width: 28,
    height: 28,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.primary,
  },
  locationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  locationText: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: "600",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerIconButton: {
    padding: 6,
    position: "relative",
  },
  notifBadge: {
    position: "absolute",
    top: 2,
    right: 2,
    backgroundColor: colors.danger,
    borderRadius: 9,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  notifBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: "800",
    textAlign: "center",
  },
  signInBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  signInText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  headerContainer: {
    paddingVertical: 12,
    gap: 12,
  },
  searchRow: {
    flexDirection: "row",
    gap: 10,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: colors.text,
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  filterBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: colors.primaryDark,
    borderRadius: 10,
    width: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.bg,
  },
  filterBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: "800",
  },
  chipsScroll: {
    flexDirection: "row",
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
  },
  categoryPillTextActive: {
    color: colors.white,
  },
  nhPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  nhPillActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  nhPillText: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: "600",
  },
  nhPillTextActive: {
    color: colors.primary,
  },
  viewSortBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  resultsCount: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
  },
  viewToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  viewToggleText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
    marginTop: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.muted,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 18,
  },
  comparisonFloatingBar: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: colors.text,
    padding: 12,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 8,
  },
  comparisonBarText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "600",
  },
  comparisonBarBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  comparisonBarBtnText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  resetText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600",
  },
  modalScroll: {
    padding: 16,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
    marginTop: 14,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  modalChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  modalChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  modalChipTextActive: {
    color: colors.white,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  priceInput: {
    flex: 1,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
    color: colors.text,
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
});

export default RoomsScreen;
