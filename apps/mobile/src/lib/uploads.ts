import * as ImagePicker from "expo-image-picker";
import { api } from "./api";
import {
  MAX_IMAGE_FILE_SIZE,
  MAX_VIDEO_FILE_SIZE,
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
} from "@yegnabet/shared";

export async function pickImage(): Promise<ImagePicker.ImagePickerAsset | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return null;
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.85,
    allowsEditing: false,
  });
  if (res.canceled || !res.assets?.length) return null;
  return res.assets[0];
}

export async function pickMultipleImages(): Promise<ImagePicker.ImagePickerAsset[]> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return [];
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.85,
    allowsMultipleSelection: true,
  });
  if (res.canceled || !res.assets?.length) return [];
  return res.assets;
}

export async function pickVideo(): Promise<ImagePicker.ImagePickerAsset | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return null;
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Videos,
    allowsEditing: false,
  });
  if (res.canceled || !res.assets?.length) return null;
  return res.assets[0];
}

export interface DirectUploadOptions {
  folder?: "rooms" | "roommates" | "avatars";
}

export type UploadableAsset =
  | ImagePicker.ImagePickerAsset
  | { uri: string; mimeType?: string; fileName?: string; type?: string; fileSize?: number };

/**
 * Uploads an image or video directly from the mobile device to Cloudflare R2
 * using a presigned URL, then asks the API to publish the media.
 *
 * Strict validation:
 * - Image: strictly under 5MB (JPEG, PNG, WebP)
 * - Video: maximum 200MB (MP4, WebM, QuickTime)
 */
export async function uploadDirectToStorage(
  asset: UploadableAsset,
  options: DirectUploadOptions = {}
): Promise<{ publicUrl: string; key: string; thumbnailUrl?: string }> {
  const { folder = "rooms" } = options;

  const ext = (asset.uri.split(".").pop() ?? (asset.type === "video" ? "mp4" : "jpg")).toLowerCase();
  const isVideo = asset.type === "video" || ext === "mp4" || ext === "mov" || ext === "webm";
  const contentType =
    asset.mimeType || (isVideo ? (ext === "mov" ? "video/quicktime" : "video/mp4") : `image/${ext === "jpg" ? "jpeg" : ext}`);

  // Fetch local file as blob to get exact size and payload for PUT
  const fileBlob = await (await fetch(asset.uri)).blob();
  const fileSize = fileBlob.size;
  const fileType = isVideo ? "video" : "image";

  if (isVideo) {
    if (!ALLOWED_VIDEO_MIME_TYPES.includes(contentType)) {
      throw new Error(`Invalid video format: ${contentType}. Allowed: MP4, WebM, MOV.`);
    }
    if (fileSize > MAX_VIDEO_FILE_SIZE) {
      const maxMb = (MAX_VIDEO_FILE_SIZE / (1024 * 1024)).toFixed(0);
      const fileMb = (fileSize / (1024 * 1024)).toFixed(1);
      throw new Error(`Video (${fileMb}MB) exceeds maximum limit of ${maxMb}MB.`);
    }
  } else {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(contentType)) {
      throw new Error(`Invalid image format: ${contentType}. Allowed: JPEG, PNG, WebP.`);
    }
    if (fileSize > MAX_IMAGE_FILE_SIZE) {
      const maxMb = (MAX_IMAGE_FILE_SIZE / (1024 * 1024)).toFixed(0);
      const fileMb = (fileSize / (1024 * 1024)).toFixed(1);
      throw new Error(`Image (${fileMb}MB) exceeds strict limit of ${maxMb}MB.`);
    }
  }

  // 1. Get presigned upload URL from API
  const fileName = ("fileName" in asset && asset.fileName) || `media_${Date.now()}.${ext}`;
  const presignedRes = await api.post<{
    uploadUrl: string;
    uploadId: string;
    expiresIn: number;
  }>("/uploads/presigned-url", {
    fileName,
    fileType,
    contentType,
    fileSize,
    folder,
  });

  if (!presignedRes.data) throw new Error("The upload URL was missing from the server response.");
  const { uploadUrl, uploadId } = presignedRes.data;

  // 2. Direct PUT to Cloudflare R2
  const uploadResponse = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": contentType,
    },
    body: fileBlob,
  });

  if (!uploadResponse.ok) {
    throw new Error(`Storage upload failed with status ${uploadResponse.status}`);
  }

  const { data } = await api.post<{ publicUrl: string; key: string; thumbnailUrl?: string }>("/uploads/finalize", {
    uploadId,
    fileType,
    folder,
  });
  if (!data) throw new Error("The published media was missing from the server response.");
  return data;
}

/**
 * Upload multiple room images directly to Cloudflare R2 and save them in the database
 */
export async function uploadRoomImages(
  roomId: string,
  assets: UploadableAsset[]
): Promise<void> {
  if (!assets.length) return;

  const uploaded: { url: string; thumbnailUrl?: string }[] = [];

  for (const asset of assets) {
    const { publicUrl, thumbnailUrl } = await uploadDirectToStorage(asset, { folder: "rooms" });
    uploaded.push({ url: publicUrl, thumbnailUrl });
  }

  // Attach all uploaded URLs directly to room in DB
  await api.post(`/rooms/${roomId}/images/direct`, { images: uploaded });
}

export async function uploadRoomImage(
  roomIdOrUserId: string,
  asset: UploadableAsset
): Promise<string> {
  const { publicUrl } = await uploadDirectToStorage(asset, { folder: "rooms" });
  return publicUrl;
}
