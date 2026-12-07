import { z } from "zod";
import {
  MAX_IMAGE_FILE_SIZE,
  MAX_VIDEO_FILE_SIZE,
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
} from "../constants.js";

export const uploadTypeEnum = z.enum(["image", "video"]);
export type UploadType = z.infer<typeof uploadTypeEnum>;

export const uploadFolderEnum = z.enum(["rooms", "roommates", "avatars"]);
export type UploadFolder = z.infer<typeof uploadFolderEnum>;

export const presignedUrlRequestSchema = z
  .object({
    fileName: z.string().min(1, "File name is required"),
    fileType: uploadTypeEnum,
    contentType: z.string().min(1, "Content type is required"),
    fileSize: z.number().int().positive("File size must be positive"),
    folder: uploadFolderEnum.default("rooms"),
  })
  .superRefine((data, ctx) => {
    if (data.fileType === "image") {
      if (!ALLOWED_IMAGE_MIME_TYPES.includes(data.contentType)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["contentType"],
          message: `Invalid image type. Allowed: ${ALLOWED_IMAGE_MIME_TYPES.join(", ")}`,
        });
      }
      if (data.fileSize > MAX_IMAGE_FILE_SIZE) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fileSize"],
          message: `Image file exceeds maximum allowed size of 5MB (${(MAX_IMAGE_FILE_SIZE / (1024 * 1024)).toFixed(0)}MB)`,
        });
      }
    } else if (data.fileType === "video") {
      if (!ALLOWED_VIDEO_MIME_TYPES.includes(data.contentType)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["contentType"],
          message: `Invalid video type. Allowed: ${ALLOWED_VIDEO_MIME_TYPES.join(", ")}`,
        });
      }
      if (data.fileSize > MAX_VIDEO_FILE_SIZE) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fileSize"],
          message: `Video file exceeds maximum allowed size of 200MB (${(MAX_VIDEO_FILE_SIZE / (1024 * 1024)).toFixed(0)}MB)`,
        });
      }
    }
  });

export type PresignedUrlRequest = z.infer<typeof presignedUrlRequestSchema>;

export const finalizeUploadSchema = z.object({
  uploadId: z.string().uuid(),
  folder: uploadFolderEnum,
  fileType: uploadTypeEnum,
});

export const attachRoomImagesSchema = z.object({
  images: z
    .array(
      z.object({
        url: z.string().url("Valid image URL is required"),
        thumbnailUrl: z.string().url().optional().nullable(),
        description: z.string().max(255).optional().nullable(),
      })
    )
    .min(1, "At least one image is required")
    .max(10, "Maximum 10 images allowed"),
});

export type AttachRoomImagesInput = z.infer<typeof attachRoomImagesSchema>;

export const attachRoomVideoSchema = z.object({
  videoUrl: z.string().url("Valid video URL is required"),
  thumbnailUrl: z.string().url().optional().nullable(),
});

export type AttachRoomVideoInput = z.infer<typeof attachRoomVideoSchema>;
