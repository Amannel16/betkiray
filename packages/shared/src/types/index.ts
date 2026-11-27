import { z } from "zod";
import * as authSchemas from "../schemas/auth.js";
import * as roomSchemas from "../schemas/room.js";
import * as viewingSchemas from "../schemas/viewing.js";
import * as reportSchemas from "../schemas/report.js";
import * as messageSchemas from "../schemas/message.js";
import * as boostSchemas from "../schemas/boost.js";
import * as adminSchemas from "../schemas/admin.js";
import * as notifSchemas from "../schemas/notification.js";
import { AppRole, ApprovalStatus } from "../enums.js";

// Inferred DTO types
export type RegisterDto = z.infer<typeof authSchemas.registerSchema>;
export type LoginDto = z.infer<typeof authSchemas.loginSchema>;
export type RefreshTokenDto = z.infer<typeof authSchemas.refreshTokenSchema>;
export type ForgotPasswordDto = z.infer<typeof authSchemas.forgotPasswordSchema>;
export type ResetPasswordDto = z.infer<typeof authSchemas.resetPasswordSchema>;
export type ChangePasswordDto = z.infer<typeof authSchemas.changePasswordSchema>;

export type CreateRoomDto = z.infer<typeof roomSchemas.createRoomSchema>;
export type UpdateRoomDto = z.infer<typeof roomSchemas.updateRoomSchema>;
export type RoomQueryDto = z.infer<typeof roomSchemas.roomQuerySchema>;
export type RoomImageDto = z.infer<typeof roomSchemas.roomImageSchema>;

export type CreateViewingRequestDto = z.infer<typeof viewingSchemas.createViewingRequestSchema>;
export type UpdateViewingStatusDto = z.infer<typeof viewingSchemas.updateViewingStatusSchema>;

export type CreateReportDto = z.infer<typeof reportSchemas.createReportSchema>;
export type UpdateReportDto = z.infer<typeof reportSchemas.updateReportSchema>;

export type CreateConversationDto = z.infer<typeof messageSchemas.createConversationSchema>;
export type SendMessageDto = z.infer<typeof messageSchemas.sendMessageSchema>;

export type ApplyBoostDto = z.infer<typeof boostSchemas.applyBoostSchema>;

export type UpdateUserStatusDto = z.infer<typeof adminSchemas.updateUserStatusSchema>;
export type UpdateRoomStatusDto = z.infer<typeof adminSchemas.updateRoomStatusSchema>;
export type AuditLogQueryDto = z.infer<typeof adminSchemas.auditLogQuerySchema>;

export type UpdateNotificationPreferencesDto = z.infer<typeof notifSchemas.updateNotificationPreferencesSchema>;

// User Profile representation
export interface UserProfile {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  phoneVerified: boolean;
  avatarUrl: string | null;
  status: ApprovalStatus;
  role: AppRole;
  roles: AppRole[];
  referralCode: string | null;
  referredBy: string | null;
  createdAt: string;
  updatedAt: string;
}

// Room representation for list and details
export interface RoomListItem {
  id: string;
  title: string;
  description: string;
  shortDescription: string;
  images: { id: string; url: string; description: string | null; display_order: number }[];
  size: number;
  rooms: number;
  bathrooms: number;
  price: number;
  location: {
    city: string;
    area: string;
  };
  facilities: string[];
  isAvailable: boolean;
  ownerId: string;
  ownerName: string;
  status: ApprovalStatus;
  isFeatured: boolean;
  latitude: number | null;
  longitude: number | null;
  videoUrl?: string | null;
  videoThumbnailUrl?: string | null;
  createdAt: string;
}

export interface RoomDetail extends RoomListItem {
  ownerPhone?: string | null;
  ownerEmail?: string | null;
}

// Standard API Response envelope
export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  code: string;
  message: string;
  details?: unknown;
}

export interface CursorPaginatedResponse<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
  total?: number;
}

