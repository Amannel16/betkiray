import { api } from "./api";
import {
  MAX_IMAGE_FILE_SIZE,
  MAX_VIDEO_FILE_SIZE,
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
} from "@yegnabet/shared";

export interface DirectUploadResult {
  publicUrl: string;
  key: string;
  thumbnailUrl?: string;
}

export interface DirectUploadOptions {
  folder?: "rooms" | "roommates" | "avatars";
  onProgress?: (percent: number) => void;
}

/**
 * Directly uploads an image or video to Cloudflare R2 using a Presigned URL.
 * Files upload to private storage before the API publishes them.
 *
 * Strict validation:
 * - Images: strictly under 5MB (JPEG, PNG, WebP)
 * - Videos: maximum 200MB (MP4, WebM, QuickTime)
 */
export async function uploadDirectToStorage(
  file: File,
  options: DirectUploadOptions = {}
): Promise<DirectUploadResult> {
  const { folder = "rooms", onProgress } = options;
  const isVideo = file.type.startsWith("video/");
  const isImage = file.type.startsWith("image/");
  const fileType = isVideo ? "video" : "image";

  if (!isImage && !isVideo) {
    throw new Error(`Unsupported file category: ${file.type}. Please select an image or video.`);
  }

  if (isImage) {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
      throw new Error(`Invalid image type: ${file.type}. Allowed: JPEG, PNG, WebP.`);
    }
    if (file.size > MAX_IMAGE_FILE_SIZE) {
      const maxMb = (MAX_IMAGE_FILE_SIZE / (1024 * 1024)).toFixed(0);
      const fileMb = (file.size / (1024 * 1024)).toFixed(1);
      throw new Error(`Image size (${fileMb}MB) exceeds strict ${maxMb}MB limit.`);
    }
  }

  if (isVideo) {
    if (!ALLOWED_VIDEO_MIME_TYPES.includes(file.type)) {
      throw new Error(`Invalid video format: ${file.type}. Allowed: MP4, WebM, MOV.`);
    }
    if (file.size > MAX_VIDEO_FILE_SIZE) {
      const maxMb = (MAX_VIDEO_FILE_SIZE / (1024 * 1024)).toFixed(0);
      const fileMb = (file.size / (1024 * 1024)).toFixed(1);
      throw new Error(`Video size (${fileMb}MB) exceeds maximum ${maxMb}MB limit.`);
    }
  }

  // 1. Request presigned upload URL from API
  const presignedRes = await api.post<{
    data: {
      uploadUrl: string;
      uploadId: string;
      expiresIn: number;
    };
  }>("/uploads/presigned-url", {
    fileName: file.name,
    fileType,
    contentType: file.type,
    fileSize: file.size,
    folder,
  });

  const { uploadUrl, uploadId } = presignedRes.data;

  if (
    typeof window !== "undefined" &&
    window.location.protocol === "https:" &&
    uploadUrl.startsWith("http://")
  ) {
    throw new Error(
      "Storage endpoint is using HTTP/localhost instead of Cloudflare R2 HTTPS. Configure S3_ENDPOINT and S3_PUBLIC_ENDPOINT on your backend."
    );
  }

  // 2. Direct PUT to the private bucket
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl, true);
    xhr.setRequestHeader("Content-Type", file.type);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(
          new Error(
            `Direct storage upload failed with status ${xhr.status}: ${xhr.statusText}`
          )
        );
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          "Network error during direct storage upload to Cloudflare R2 (verify your R2 bucket CORS policy allows PUT from this website)."
        )
      );
    };

    xhr.send(file);
  });

  const { data } = await api.post<{ data: DirectUploadResult }>("/uploads/finalize", {
    uploadId,
    fileType,
    folder,
  });
  return data;
}
