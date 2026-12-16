import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { colors } from "../../theme/colors";
import { designSystem } from "../../theme/designSystem";
import {
  roommatesMobileApi,
  RoommateListing,
  RoommateListingType,
} from "../../lib/roommates";
import { SafetyGuidanceBanner } from "../../components/SafetyGuidanceBanner";
import { RoommateFilterModal, FilterOptions } from "../../components/RoommateFilterModal";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "react-i18next";

export const RoommatesScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();

  const [selectedType, setSelectedType] = useState<RoommateListingType>(
    RoommateListingType.OFFERING_SHARED_ROOM
  );
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({});
  const [searchQuery, setSearchQuery] = useState("");

  const queryParams = {
    listingType: selectedType,
    city: filters.city,
    subcity: filters.subcity,
    maxPrice: filters.maxPrice,
    accommodationType: filters.accommodationType,
    gender: filters.gender,
    hasPrivateBathroom: filters.hasPrivateBathroom,
    hasWifi: filters.hasWifi,
    isFurnished: filters.isFurnished,
    sortBy: filters.sortBy || "newest",
  };

  const { data, isLoading, refetch, isRefetching } = useQuery<{
    listings: RoommateListing[];
    total: number;
  }>({
    queryKey: ["mobile-roommates", queryParams],
    queryFn: () => roommatesMobileApi.searchListings(queryParams),
  });

  const handleSaveToggle = async (listingId: string) => {
    if (!user) {
      navigation.navigate("Auth");
      return;
    }
    try {
      await roommatesMobileApi.saveListing(listingId);
      refetch();
    } catch {
      // ignore
    }
  };

  const filteredListings = (data?.listings || []).filter((l) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      l.title.toLowerCase().includes(q) ||
      l.city.toLowerCase().includes(q) ||
      (l.subcity && l.subcity.toLowerCase().includes(q))
    );
  });

  const renderCard = ({ item }: { item: RoommateListing }) => {
    const isOffering = item.listingType === RoommateListingType.OFFERING_SHARED_ROOM;
    const spotsLeft = Math.max(0, item.occupantsTotal - item.occupantsCurrent);
    const coverImage =
      item.images && item.images.length > 0
        ? item.images[0]
        : "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80";

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.88}
        onPress={() => navigation.navigate("RoommateDetail", { id: item.id, title: item.title })}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: coverImage }} style={styles.image} resizeMode="cover" />
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.badge,
                { backgroundColor: isOffering ? colors.primary : colors.success },
              ]}
            >
              <Text style={styles.badgeText}>
                {isOffering ? t("roommates.badge.offering", "Offering Room") : t("roommates.badge.seeking", "Seeking Roommate")}
              </Text>
            </View>

            {spotsLeft > 0 && isOffering && (
              <View style={[styles.badge, styles.secondaryBadge]}>
                <Text style={styles.secondaryBadgeText}>
                  {spotsLeft} {spotsLeft === 1 ? t("roommates.spotLeft", "spot left") : t("roommates.spotsLeft", "spots left")}
                </Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.heartBtn}
            onPress={() => handleSaveToggle(item.id)}
          >
            <MaterialCommunityIcons name="heart-outline" size={18} color={colors.white} />
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          <View style={styles.locationRow}>
            <MaterialCommunityIcons name="map-marker" size={14} color={colors.primary} />
            <Text style={styles.locationText}>
              {item.subcity ? `${item.subcity}, ` : ""}
              {item.city}
            </Text>
          </View>

          <Text style={styles.title} numberOfLines={1}>
            {item.title}
          </Text>

          <Text style={styles.description} numberOfLines={2}>
            {item.description}
          </Text>

          {/* Quick Amenities */}
          <View style={styles.amenitiesRow}>
            {item.hasPrivateBathroom && (
              <View style={styles.miniPill}>
                <MaterialCommunityIcons name="shower" size={12} color={colors.primary} />
                <Text style={styles.miniPillText}>{t("roommates.form.privateBath", "Private Bath")}</Text>
              </View>
            )}
            {item.hasWifi && (
              <View style={styles.miniPill}>
                <MaterialCommunityIcons name="wifi" size={12} color={colors.primary} />
                <Text style={styles.miniPillText}>{t("roommates.form.fastWifi", "Wifi")}</Text>
              </View>
            )}
            {item.isFurnished && (
              <View style={styles.miniPill}>
                <MaterialCommunityIcons name="bed" size={12} color={colors.primary} />
                <Text style={styles.miniPillText}>{t("roommates.form.furnished", "Furnished")}</Text>
              </View>
            )}
          </View>

          <View style={styles.footerRow}>
            <View>
              <Text style={styles.priceLabel}>{isOffering ? t("roommates.yourShare", "Your monthly share") : t("roommates.budget", "Monthly budget")}</Text>
              <Text style={styles.priceValue}>
                {item.monthlyContribution.toLocaleString()}{" "}
                <Text style={styles.priceCurrency}>ETB / {t("roommates.monthShort", "mo")}</Text>
              </Text>
            </View>

            <View style={styles.hostContainer}>
              <Text style={styles.hostName} numberOfLines={1}>
                {item.user?.fullName || "User"}
              </Text>
              <Text style={styles.hostCategory}>
                {item.profileCategory.replace(/_/g, " ").toLowerCase()}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const topPadding = Math.max(
    insets.top,
    Platform.OS === "android" ? (StatusBar.currentHeight ?? 24) : 0
  );

  return (
    <View style={styles.container}>
      {/* Top Header with Safe Area Protection */}
      <View style={[styles.headerSafeArea, { paddingTop: topPadding }]}>
        {/* Search & Actions Bar */}
        <View style={styles.searchBarContainer}>
          <View style={styles.searchBox}>
            <MaterialCommunityIcons name="magnify" size={20} color={colors.muted} />
            <TextInput
              style={styles.searchInput}
              placeholder={t("roommates.searchPlaceholder", "Search area, city...")}
              placeholderTextColor={colors.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery("")}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialCommunityIcons name="close-circle" size={16} color={colors.muted} />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => setFilterModalVisible(true)}
          >
            <MaterialCommunityIcons name="tune-variant" size={20} color={colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate("MyRoommates")}
          >
            <MaterialCommunityIcons name="account-cog-outline" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Category Toggle Tabs */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[
              styles.tabButton,
              selectedType === RoommateListingType.OFFERING_SHARED_ROOM && styles.activeTabButton,
            ]}
            onPress={() => setSelectedType(RoommateListingType.OFFERING_SHARED_ROOM)}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons
              name="home-heart"
              size={18}
              color={
                selectedType === RoommateListingType.OFFERING_SHARED_ROOM ? colors.white : colors.muted
              }
            />
            <Text
              numberOfLines={1}
              style={[
                styles.tabText,
                selectedType === RoommateListingType.OFFERING_SHARED_ROOM && styles.activeTabText,
              ]}
            >
              {t("roommates.tabs.offering", "Find Roommate")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabButton,
              selectedType === RoommateListingType.SEEKING_ROOMMATE && styles.activeTabButton,
            ]}
            onPress={() => setSelectedType(RoommateListingType.SEEKING_ROOMMATE)}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons
              name="account-search"
              size={18}
              color={
                selectedType === RoommateListingType.SEEKING_ROOMMATE ? colors.white : colors.muted
              }
            />
            <Text
              numberOfLines={1}
              style={[
                styles.tabText,
                selectedType === RoommateListingType.SEEKING_ROOMMATE && styles.activeTabText,
              ]}
            >
              {t("roommates.tabs.seeking", "Find a Room")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Safety Banner */}
      <View style={{ paddingHorizontal: 12, paddingTop: 8 }}>
        <SafetyGuidanceBanner compact />
      </View>

      {/* Listings List */}
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>{t("roommates.browse.searching", "Loading roommate listings...")}</Text>
        </View>
      ) : (
        <FlatList
          data={filteredListings}
          keyExtractor={(item) => item.id}
          renderItem={renderCard}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                refetch();
              }}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="account-group-outline" size={48} color={colors.muted} />
              <Text style={styles.emptyTitle}>{t("roommates.browse.noListingsFound", "No roommate listings found")}</Text>
              <Text style={styles.emptySubtitle}>
                {t("roommates.browse.noListingsDesc", "Try adjusting your search criteria or be the first to post!")}
              </Text>
            </View>
          }
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigation.navigate("CreateRoommate")}
      >
        <MaterialCommunityIcons name="plus" size={24} color={colors.white} />
        <Text style={styles.fabText}>{t("roommates.browse.postBtn", "Post Listing")}</Text>
      </TouchableOpacity>

      {/* Filter Modal */}
      <RoommateFilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        filters={filters}
        onApply={setFilters}
        onReset={() => setFilters({})}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  headerSafeArea: {
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderColor: colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: designSystem.spacing.sm,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: colors.card,
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bg,
    borderRadius: designSystem.borderRadius.full,
    paddingHorizontal: 12,
    height: 40,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
    paddingVertical: 0,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: designSystem.borderRadius.full,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabBar: {
    flexDirection: "row",
    paddingHorizontal: designSystem.spacing.sm,
    paddingBottom: 10,
    paddingTop: 2,
    backgroundColor: colors.card,
    gap: 8,
  },
  tabButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: designSystem.borderRadius.full,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeTabButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.muted,
    flexShrink: 1,
  },
  activeTabText: {
    color: colors.white,
  },
  listContent: {
    padding: designSystem.spacing.md,
    gap: designSystem.spacing.md,
    paddingBottom: 80,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: designSystem.borderRadius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    ...designSystem.shadows.sm,
  },
  imageContainer: {
    height: 160,
    width: "100%",
    backgroundColor: colors.border,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  badgeRow: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: designSystem.borderRadius.sm,
  },
  badgeText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  secondaryBadge: {
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  secondaryBadgeText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: "700",
  },
  heartBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    padding: designSystem.spacing.md,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  locationText: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: "600",
  },
  title: {
    ...designSystem.typography.bodyBold,
    marginBottom: 4,
  },
  description: {
    ...designSystem.typography.caption,
    lineHeight: 18,
    marginBottom: 8,
  },
  amenitiesRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 8,
  },
  miniPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.bg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  miniPillText: {
    fontSize: 10,
    color: colors.muted,
    fontWeight: "600",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  priceLabel: {
    fontSize: 11,
    color: colors.muted,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  priceCurrency: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: "700",
  },
  hostContainer: {
    alignItems: "flex-end",
  },
  hostName: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
  },
  hostCategory: {
    fontSize: 10,
    color: colors.muted,
    textTransform: "capitalize",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 8,
    fontSize: 13,
    color: colors.muted,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    ...designSystem.typography.bodyBold,
    marginTop: 12,
  },
  emptySubtitle: {
    ...designSystem.typography.caption,
    textAlign: "center",
    marginTop: 4,
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 20,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: designSystem.borderRadius.full,
    ...designSystem.shadows.md,
  },
  fabText: {
    color: colors.white,
    fontWeight: "800",
    fontSize: 14,
  },
});

export default RoommatesScreen;
