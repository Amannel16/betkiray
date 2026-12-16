import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Switch,
  Image,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { designSystem } from "../../theme/designSystem";
import {
  roommatesMobileApi,
  RoommateListingType,
  RoommateAccommodationType,
  RoommateProfileCategory,
} from "../../lib/roommates";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";
import { useTranslation } from "react-i18next";
import { pickImage, pickVideo, uploadDirectToStorage } from "../../lib/uploads";

const ETHIOPIAN_CITIES = ["Addis Ababa", "Hawassa", "Adama", "Bahir Dar", "Mekelle", "Dire Dawa"];
const ADDIS_SUBCITIES = ["Bole", "Yeka", "Kirkos", "Arada", "Lideta", "Nifas Silk", "Gullele"];

export const CreateRoommateScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { user } = useAuth();
  const listingId = route.params?.id;
  const isEdit = !!listingId;

  const [loadingInitial, setLoadingInitial] = useState(isEdit);
  const [listingType, setListingType] = useState<RoommateListingType>(
    RoommateListingType.OFFERING_SHARED_ROOM
  );
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("Addis Ababa");
  const [subcity, setSubcity] = useState("Bole");
  const [totalRent, setTotalRent] = useState("12000");
  const [monthlyContribution, setMonthlyContribution] = useState("6000");
  const [utilitiesIncluded, setUtilitiesIncluded] = useState(false);
  const [estimatedUtilities, setEstimatedUtilities] = useState("1000");
  const [securityDeposit, setSecurityDeposit] = useState("6000");
  const [occupantsCurrent, setOccupantsCurrent] = useState("1");
  const [occupantsTotal, setOccupantsTotal] = useState("2");
  const [preferredGender, setPreferredGender] = useState("Any");

  // Amenities
  const [hasPrivateBathroom, setHasPrivateBathroom] = useState(false);
  const [hasWifi, setHasWifi] = useState(true);
  const [isFurnished, setIsFurnished] = useState(false);
  const [hasKitchenAccess, setHasKitchenAccess] = useState(true);
  const [hasWaterReserve, setHasWaterReserve] = useState(true);
  const [hasBackupGenerator, setHasBackupGenerator] = useState(false);
  const [hasLaundry, setHasLaundry] = useState(true);

  // Preferences
  const [smokingAllowed, setSmokingAllowed] = useState(false);
  const [petsAllowed, setPetsAllowed] = useState(false);
  const [cleanlinessLevel, setCleanlinessLevel] = useState("MODERATE");
  const [sleepSchedule, setSleepSchedule] = useState("FLEXIBLE");

  // Media
  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit && listingId) {
      (async () => {
        try {
          const item = await roommatesMobileApi.getListingById(listingId);
          if (item) {
            setListingType(item.listingType);
            setTitle(item.title);
            setDescription(item.description);
            setCity(item.city);
            setSubcity(item.subcity || "Bole");
            setTotalRent(String(item.totalMonthlyRent));
            setMonthlyContribution(String(item.monthlyContribution));
            setUtilitiesIncluded(item.utilitiesIncluded);
            setEstimatedUtilities(String(item.estimatedUtilities || 0));
            setSecurityDeposit(String(item.securityDeposit || 0));
            setOccupantsCurrent(String(item.occupantsCurrent));
            setOccupantsTotal(String(item.occupantsTotal));
            setHasPrivateBathroom(item.hasPrivateBathroom);
            setHasWifi(item.hasWifi);
            setIsFurnished(item.isFurnished);
            if (item.images && item.images.length > 0) {
              setImages(item.images);
            }
            if (item.videoUrl) {
              setVideoUrl(item.videoUrl);
            }
            if (item.preferences) {
              setSmokingAllowed(item.preferences.smokingAllowed);
              setPetsAllowed(item.preferences.petsAllowed);
              setPreferredGender(item.preferences.preferredGender || "Any");
              setCleanlinessLevel(item.preferences.cleanlinessLevel || "MODERATE");
              setSleepSchedule(item.preferences.sleepSchedule || "FLEXIBLE");
            }
          }
        } catch {
          Alert.alert("Error", "Failed to load listing for editing");
        } finally {
          setLoadingInitial(false);
        }
      })();
    }
  }, [isEdit, listingId]);

  const handlePickImage = async () => {
    try {
      const asset = await pickImage();
      if (!asset) return;
      setUploadingMedia(true);
      setUploadStatus("Uploading image directly to Cloudflare R2...");
      const { publicUrl } = await uploadDirectToStorage(asset, { folder: "roommates" });
      setImages((prev) => [...prev, publicUrl]);
    } catch (err: any) {
      Alert.alert("Upload Failed", err.message || "Failed to upload image");
    } finally {
      setUploadingMedia(false);
      setUploadStatus("");
    }
  };

  const handlePickVideo = async () => {
    try {
      const asset = await pickVideo();
      if (!asset) return;
      setUploadingMedia(true);
      setUploadStatus("Uploading video directly to Cloudflare R2...");
      const { publicUrl } = await uploadDirectToStorage(asset, { folder: "roommates" });
      setVideoUrl(publicUrl);
    } catch (err: any) {
      Alert.alert("Upload Failed", err.message || "Failed to upload video");
    } finally {
      setUploadingMedia(false);
      setUploadStatus("");
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert("Login Required", "Please sign in to publish a roommate listing.");
      navigation.navigate("Auth");
      return;
    }

    if (!title.trim() || title.length < 5) {
      Alert.alert("Invalid Title", "Please provide a descriptive title (at least 5 characters).");
      return;
    }

    if (!description.trim() || description.length < 20) {
      Alert.alert("Invalid Description", "Please write a detailed description (at least 20 characters).");
      return;
    }

    const total = Number(totalRent);
    const contribution = Number(monthlyContribution);

    if (contribution <= 0 || contribution > total) {
      Alert.alert("Invalid Pricing", "Monthly contribution must be greater than 0 and cannot exceed total rent.");
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        listingType,
        profileCategory: RoommateProfileCategory.EMPLOYEE,
        title,
        description,
        city,
        subcity,
        totalMonthlyRent: total,
        monthlyContribution: contribution,
        utilitiesIncluded,
        estimatedUtilities: utilitiesIncluded ? 0 : Number(estimatedUtilities) || 0,
        securityDeposit: Number(securityDeposit) || 0,
        splitRule: "EQUAL",
        accommodationType: RoommateAccommodationType.SHARED_ROOM,
        bedroomCount: 1,
        bathroomCount: 1,
        isFurnished,
        hasPrivateBathroom,
        hasWifi,
        hasParking: false,
        hasKitchenAccess,
        hasLaundry,
        hasWaterReserve,
        hasBackupGenerator,
        occupantsCurrent: Number(occupantsCurrent) || 1,
        occupantsTotal: Number(occupantsTotal) || 2,
        availableFrom: new Date().toISOString(),
        leaseDurationMonths: 6,
        isNegotiable: false,
        images: images.length > 0 ? images : [
          "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
        ],
        videoUrl: videoUrl || undefined,
        preferences: {
          preferredGender: preferredGender === "Any" ? null : preferredGender,
          smokingAllowed,
          petsAllowed,
          drinkingAllowed: false,
          cleanlinessLevel,
          sleepSchedule,
          languagesSpoken: ["Amharic", "English"],
        },
      };

      if (isEdit) {
        await api.patch(`/roommates/${listingId}`, payload);
        Alert.alert("Success", "Listing updated successfully!", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      } else {
        await roommatesMobileApi.createListing(payload);
        Alert.alert("Success", "Your roommate listing was submitted for review!", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      }
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to save listing");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingInitial) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>
        {isEdit ? t("roommates.form.editTitle", "Edit Roommate Listing") : t("roommates.form.createTitle", "Create Roommate Listing")}
      </Text>
      <Text style={styles.subHeader}>
        {isEdit ? t("roommates.form.editSubtitle", "Update your rent share, dates, or preferences.") : t("roommates.form.createSubtitle", "Find compatible roommates or offer your spare room in Ethiopia.")}
      </Text>

      {/* Category Toggle */}
      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[
            styles.toggleBtn,
            listingType === RoommateListingType.OFFERING_SHARED_ROOM && styles.activeToggle,
          ]}
          onPress={() => setListingType(RoommateListingType.OFFERING_SHARED_ROOM)}
        >
          <Text
            style={[
              styles.toggleText,
              listingType === RoommateListingType.OFFERING_SHARED_ROOM && styles.activeToggleText,
            ]}
          >
            {t("roommates.filters.findRoommate", "I Have a Room (Offering)")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.toggleBtn,
            listingType === RoommateListingType.SEEKING_ROOMMATE && styles.activeToggle,
          ]}
          onPress={() => setListingType(RoommateListingType.SEEKING_ROOMMATE)}
        >
          <Text
            style={[
              styles.toggleText,
              listingType === RoommateListingType.SEEKING_ROOMMATE && styles.activeToggleText,
            ]}
          >
            {t("roommates.filters.findRoomToShare", "I Need a Room (Seeking)")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Basic Info */}
      <View style={styles.field}>
        <Text style={styles.label}>{t("owner.title", "Listing Title")} *</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Furnished master room in Bole near Medhanialem"
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{t("owner.full", "Description & Expectations")} *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Describe your space, lifestyle habits, daily schedule, and what you are looking for in a roommate..."
          multiline
          numberOfLines={4}
        />
      </View>

      {/* Location */}
      <View style={styles.sectionHeader}>
        <MaterialCommunityIcons name="map-marker" size={16} color={colors.primary} />
        <Text style={styles.sectionHeaderText}>{t("roommates.form.stepBasicInfo", "Location Details")}</Text>
      </View>

      <View style={styles.row}>
        <View style={[styles.field, { flex: 1 }]}>
          <Text style={styles.label}>{t("roommates.filters.city", "City")}</Text>
          <TextInput style={styles.input} value={city} onChangeText={setCity} />
        </View>

        <View style={[styles.field, { flex: 1 }]}>
          <Text style={styles.label}>{t("roommates.filters.subcity", "Subcity / Zone")}</Text>
          <TextInput style={styles.input} value={subcity} onChangeText={setSubcity} />
        </View>
      </View>

      {/* Financials */}
      <View style={styles.sectionHeader}>
        <MaterialCommunityIcons name="cash" size={16} color={colors.primary} />
        <Text style={styles.sectionHeaderText}>{t("roommates.form.stepFinancials", "Financial Breakdown (ETB)")}</Text>
      </View>

      <View style={styles.row}>
        <View style={[styles.field, { flex: 1 }]}>
          <Text style={styles.label}>{t("roommates.calculator.totalRent", "Total Property Rent")}</Text>
          <TextInput
            style={styles.input}
            value={totalRent}
            onChangeText={setTotalRent}
            keyboardType="numeric"
          />
        </View>

        <View style={[styles.field, { flex: 1 }]}>
          <Text style={styles.label}>{t("roommates.yourShare", "Monthly Share")} *</Text>
          <TextInput
            style={styles.input}
            value={monthlyContribution}
            onChangeText={setMonthlyContribution}
            keyboardType="numeric"
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={[styles.field, { flex: 1 }]}>
          <Text style={styles.label}>{t("roommates.calculator.deposit", "Security Deposit")}</Text>
          <TextInput
            style={styles.input}
            value={securityDeposit}
            onChangeText={setSecurityDeposit}
            keyboardType="numeric"
          />
        </View>

        <View style={[styles.field, { flex: 1 }]}>
          <Text style={styles.label}>{t("roommates.calculator.utilitiesEstimate", "Est. Utilities")}</Text>
          <TextInput
            style={styles.input}
            value={estimatedUtilities}
            onChangeText={setEstimatedUtilities}
            keyboardType="numeric"
            editable={!utilitiesIncluded}
          />
        </View>
      </View>

      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>{t("roommates.calculator.utilitiesIncluded", "Utilities (Water, Power, Wifi) included in share")}</Text>
        <Switch value={utilitiesIncluded} onValueChange={setUtilitiesIncluded} />
      </View>

      {/* Occupancy */}
      <View style={styles.row}>
        <View style={[styles.field, { flex: 1 }]}>
          <Text style={styles.label}>{t("roommates.stats.occupancy", "Current Occupants")}</Text>
          <TextInput
            style={styles.input}
            value={occupantsCurrent}
            onChangeText={setOccupantsCurrent}
            keyboardType="numeric"
          />
        </View>

        <View style={[styles.field, { flex: 1 }]}>
          <Text style={styles.label}>{t("roommates.form.stepCapacity", "Total Capacity")}</Text>
          <TextInput
            style={styles.input}
            value={occupantsTotal}
            onChangeText={setOccupantsTotal}
            keyboardType="numeric"
          />
        </View>
      </View>

      {/* Amenities & Features */}
      <View style={styles.sectionHeader}>
        <MaterialCommunityIcons name="star-outline" size={16} color={colors.primary} />
        <Text style={styles.sectionHeaderText}>{t("roommates.detail.amenitiesTitle", "Amenities & Features")}</Text>
      </View>

      <View style={styles.switchesGroup}>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t("roommates.amenities.privateBathroom", "Private Bathroom")}</Text>
          <Switch value={hasPrivateBathroom} onValueChange={setHasPrivateBathroom} />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t("roommates.amenities.wifi", "Wifi Included")}</Text>
          <Switch value={hasWifi} onValueChange={setHasWifi} />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t("roommates.amenities.furnished", "Furnished Room")}</Text>
          <Switch value={isFurnished} onValueChange={setIsFurnished} />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t("roommates.amenities.kitchenAccess", "Kitchen Access")}</Text>
          <Switch value={hasKitchenAccess} onValueChange={setHasKitchenAccess} />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t("roommates.amenities.waterReserve", "Water Reserve (Roto)")}</Text>
          <Switch value={hasWaterReserve} onValueChange={setHasWaterReserve} />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t("roommates.amenities.backupGenerator", "Generator Backup")}</Text>
          <Switch value={hasBackupGenerator} onValueChange={setHasBackupGenerator} />
        </View>
      </View>

      {/* Lifestyle Preferences */}
      <View style={styles.sectionHeader}>
        <MaterialCommunityIcons name="heart-pulse" size={16} color={colors.primary} />
        <Text style={styles.sectionHeaderText}>{t("roommates.form.stepPreferences", "Lifestyle & House Rules")}</Text>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{t("roommates.habits.gender", "Preferred Gender")}</Text>
        <View style={styles.chipRow}>
          {["Any", "Female", "Male"].map((g) => (
            <TouchableOpacity
              key={g}
              style={[styles.chip, preferredGender === g && styles.chipActive]}
              onPress={() => setPreferredGender(g)}
            >
              <Text style={[styles.chipText, preferredGender === g && styles.chipTextActive]}>
                {g}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.switchesGroup}>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t("roommates.habits.smokingAllowed", "Smoking Allowed")}</Text>
          <Switch value={smokingAllowed} onValueChange={setSmokingAllowed} />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t("roommates.habits.petsWelcome", "Pets Allowed")}</Text>
          <Switch value={petsAllowed} onValueChange={setPetsAllowed} />
        </View>
      </View>

      {/* Photos & Video Tour */}
      <View style={styles.sectionHeader}>
        <MaterialCommunityIcons name="image-multiple-outline" size={16} color={colors.primary} />
        <Text style={styles.sectionHeaderText}>Listing Photos & Video Tour</Text>
      </View>

      <Text style={{ fontSize: 11, color: colors.muted }}>
        Direct Cloudflare R2 upload (Zero server RAM consumption). Strict limits: Images &lt; 5MB, Videos &lt; 200MB.
      </Text>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <TouchableOpacity
          style={[styles.uploadBtn, { flex: 1 }]}
          onPress={handlePickImage}
          disabled={uploadingMedia}
        >
          <MaterialCommunityIcons name="camera-plus-outline" size={18} color={colors.primary} />
          <Text style={styles.uploadBtnText}>Upload Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.uploadBtn, { flex: 1 }]}
          onPress={handlePickVideo}
          disabled={uploadingMedia}
        >
          <MaterialCommunityIcons name="video-plus-outline" size={18} color={colors.primary} />
          <Text style={styles.uploadBtnText}>{videoUrl ? "Change Video" : "Upload Video"}</Text>
        </TouchableOpacity>
      </View>

      {uploadingMedia && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 }}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={{ fontSize: 12, color: colors.primary, fontWeight: "600" }}>
            {uploadStatus || "Uploading to Cloudflare R2..."}
          </Text>
        </View>
      )}

      {images.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {images.map((img, idx) => (
            <View key={idx} style={{ position: "relative", width: 80, height: 60, borderRadius: 8, overflow: "hidden" }}>
              <Image source={{ uri: img }} style={{ width: "100%", height: "100%" }} />
              <TouchableOpacity
                style={{ position: "absolute", top: 2, right: 2, backgroundColor: "rgba(0,0,0,0.6)", borderRadius: 10, padding: 2 }}
                onPress={() => handleRemoveImage(idx)}
              >
                <MaterialCommunityIcons name="close" size={12} color={colors.white} />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {!!videoUrl && (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.card, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: colors.border }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <MaterialCommunityIcons name="video-check" size={20} color={colors.primary} />
            <Text style={{ fontSize: 12, color: colors.text, fontWeight: "600" }}>Video Tour Attached</Text>
          </View>
          <TouchableOpacity onPress={() => setVideoUrl("")}>
            <Text style={{ fontSize: 12, color: colors.danger }}>Remove</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Submit Button */}
      <TouchableOpacity
        style={styles.submitBtn}
        activeOpacity={0.85}
        onPress={handleSubmit}
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text style={styles.submitBtnText}>
            {isEdit ? t("roommates.form.saveBtn", "Update Listing") : t("roommates.form.publishBtn", "Publish Roommate Listing")}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: designSystem.spacing.lg, gap: 14, paddingBottom: 60 },
  header: { ...designSystem.typography.h2 },
  subHeader: { ...designSystem.typography.caption, marginBottom: 8 },
  toggleRow: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: colors.card,
    padding: 4,
    borderRadius: designSystem.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: designSystem.borderRadius.sm,
  },
  activeToggle: { backgroundColor: colors.primary },
  toggleText: { fontSize: 12, fontWeight: "700", color: colors.muted },
  activeToggleText: { color: colors.white },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: "600", color: colors.text },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: designSystem.borderRadius.md,
    padding: 12,
    fontSize: 14,
    color: colors.text,
  },
  textArea: { minHeight: 90, textAlignVertical: "top" },
  row: { flexDirection: "row", gap: 10 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    borderBottomWidth: 1,
    borderColor: colors.border,
    paddingBottom: 4,
  },
  sectionHeaderText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
  },
  switchesGroup: {
    backgroundColor: colors.card,
    borderRadius: designSystem.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  switchLabel: {
    fontSize: 13,
    color: colors.text,
    flex: 1,
  },
  chipRow: {
    flexDirection: "row",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: designSystem.borderRadius.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text,
  },
  chipTextActive: {
    color: colors.white,
  },
  submitBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: designSystem.borderRadius.md,
    marginTop: 16,
    ...designSystem.shadows.sm,
  },
  submitBtnText: { color: colors.white, fontWeight: "800", fontSize: 15 },
  uploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: designSystem.borderRadius.md,
    paddingVertical: 12,
  },
  uploadBtnText: { fontSize: 13, fontWeight: "600", color: colors.primary },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});

export default CreateRoommateScreen;
