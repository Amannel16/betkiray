import React, { useEffect, useState } from "react";
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { api } from "../../lib/api";
import { fetchRoomById } from "../../lib/rooms";
import { colors } from "../../theme/colors";
import { useAuth } from "../../context/AuthContext";
import { pickImage, uploadRoomImages } from "../../lib/uploads";
import Field from "../../components/Field";
import Button from "../../components/Button";
import type { OwnerStackParamList } from "../../navigation/types";

type FormState = {
  title: string; short_description: string; description: string; price: string;
  city: string; area: string; size: string; rooms_count: string; bathrooms: string;
  facilities: string;
};

const empty: FormState = {
  title: "", short_description: "", description: "", price: "", city: "",
  area: "", size: "", rooms_count: "1", bathrooms: "1", facilities: "",
};

type ImageRow = { id?: string; url: string; description: string | null; display_order: number };

const RoomFormScreen: React.FC = () => {
  const route = useRoute<RouteProp<OwnerStackParamList, "RoomForm">>();
  const nav = useNavigation();
  const { user } = useAuth();
  const id = route.params?.id;
  const [form, setForm] = useState<FormState>(empty);
  const [images, setImages] = useState<ImageRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    (async () => {
      try {
        const data = await fetchRoomById(id);
        if (data) {
          setForm({
            title: data.title,
            short_description: data.short_description ?? "",
            description: data.description ?? "",
            price: String(data.price ?? ""),
            city: data.city ?? "",
            area: data.area ?? "",
            size: String(data.size ?? ""),
            rooms_count: String(data.rooms_count ?? "1"),
            bathrooms: String(data.bathrooms ?? "1"),
            facilities: (data.facilities ?? []).join(", "),
          });
          setImages((data.images ?? []).sort((a: ImageRow, b: ImageRow) => a.display_order - b.display_order));
        }
      } catch (err: any) {
        Alert.alert("Error", err.message ?? "Could not load listing");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const addImage = async () => {
    if (!user) return;
    const asset = await pickImage();
    if (!asset) return;
    setImages((prev) => [...prev, { url: asset.uri, description: null, display_order: prev.length }]);
  };

  const removeImage = (idx: number) => setImages((prev) => prev.filter((_, i) => i !== idx));

  const save = async () => {
    if (!user) return;
    if (!form.title || !form.price || !form.city || !form.area) {
      Alert.alert("Missing info", "Title, price, city and area are required");
      return;
    }
    setSaving(true);
    const existingHttpImages = images
      .filter((img) => img.url.startsWith("http"))
      .map((img, i) => ({
        url: img.url,
        description: img.description,
        display_order: i,
      }));
    const payload = {
      title: form.title,
      shortDescription: form.short_description,
      description: form.description,
      price: Number(form.price),
      city: form.city,
      area: form.area,
      size: Number(form.size) || 0,
      roomsCount: Number(form.rooms_count) || 1,
      bathrooms: Number(form.bathrooms) || 1,
      facilities: form.facilities.split(",").map((f) => f.trim()).filter(Boolean),
      images: existingHttpImages,
    };
    try {
      let roomId = id;
      if (id) {
        await api.patch(`/rooms/${id}`, payload);
      } else {
        const res = await api.post<any>("/rooms", payload);
        roomId = res.data?.id;
      }
      const localAssets = images.filter((img) => !img.url.startsWith("http"));
      if (roomId && localAssets.length) {
        await uploadRoomImages(roomId, localAssets.map((img) => ({ uri: img.url })));
      }
      Alert.alert("Saved", "Your listing has been submitted for admin approval.");
      nav.goBack();
    } catch (e: any) {
      Alert.alert("Save failed", e.message ?? String(e));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <View style={styles.center}><Text>Loading…</Text></View>;

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <Field label="Title" value={form.title} onChangeText={(v) => setForm({ ...form, title: v })} />
      <Field label="Short description" value={form.short_description} onChangeText={(v) => setForm({ ...form, short_description: v })} />
      <Field label="Full description" value={form.description} onChangeText={(v) => setForm({ ...form, description: v })} multiline numberOfLines={4} style={{ height: 100, textAlignVertical: "top" }} />
      <View style={styles.row}>
        <View style={styles.half}><Field label="City" value={form.city} onChangeText={(v) => setForm({ ...form, city: v })} /></View>
        <View style={styles.half}><Field label="Area" value={form.area} onChangeText={(v) => setForm({ ...form, area: v })} /></View>
      </View>
      <View style={styles.row}>
        <View style={styles.half}><Field label="Price (Birr)" value={form.price} keyboardType="numeric" onChangeText={(v) => setForm({ ...form, price: v })} /></View>
        <View style={styles.half}><Field label="Size (m²)" value={form.size} keyboardType="numeric" onChangeText={(v) => setForm({ ...form, size: v })} /></View>
      </View>
      <View style={styles.row}>
        <View style={styles.half}><Field label="Rooms" value={form.rooms_count} keyboardType="numeric" onChangeText={(v) => setForm({ ...form, rooms_count: v })} /></View>
        <View style={styles.half}><Field label="Bathrooms" value={form.bathrooms} keyboardType="numeric" onChangeText={(v) => setForm({ ...form, bathrooms: v })} /></View>
      </View>
      <Field label="Facilities (comma-separated)" value={form.facilities} onChangeText={(v) => setForm({ ...form, facilities: v })} placeholder="WiFi, Parking, Kitchen" />

      <Text style={styles.label}>Photos</Text>
      <View style={styles.imgGrid}>
        {images.map((img, i) => (
          <View key={i} style={styles.thumbWrap}>
            <Image source={{ uri: img.url }} style={styles.thumb} />
            <TouchableOpacity onPress={() => removeImage(i)} style={styles.thumbX}>
              <MaterialCommunityIcons name="close" size={16} color={colors.white} />
            </TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity onPress={addImage} style={styles.addImg} disabled={uploading}>
          <MaterialCommunityIcons name={uploading ? "loading" : "plus"} size={28} color={colors.primary} />
          <Text style={{ color: colors.primary, fontSize: 12 }}>{uploading ? "Uploading…" : "Add"}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.hint}>New/edited listings require admin approval.</Text>
      <Button title={saving ? "Saving…" : "Save listing"} onPress={save} loading={saving} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  wrap: { padding: 16, gap: 12, paddingBottom: 40 },
  row: { flexDirection: "row", gap: 10 },
  half: { flex: 1 },
  label: { fontSize: 13, fontWeight: "600", color: colors.text, marginTop: 8 },
  imgGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  thumbWrap: { position: "relative" },
  thumb: { width: 90, height: 90, borderRadius: 10 },
  thumbX: { position: "absolute", top: 4, right: 4, backgroundColor: "rgba(0,0,0,0.6)", borderRadius: 999, padding: 2 },
  addImg: { width: 90, height: 90, borderRadius: 10, borderWidth: 1.5, borderColor: colors.primary, borderStyle: "dashed", alignItems: "center", justifyContent: "center" },
  hint: { color: colors.muted, fontSize: 12, textAlign: "center" },
});

export default RoomFormScreen;
