import { z } from "zod";
import { ApprovalStatus } from "../enums.js";

export const updateUserStatusSchema = z.object({
  status: z.nativeEnum(ApprovalStatus),
  reason: z.string().max(500).optional(),
});

export const updateRoomStatusSchema = z.object({
  status: z.nativeEnum(ApprovalStatus),
  reason: z.string().max(500).optional(),
});

export const auditLogQuerySchema = z.object({
  action: z.string().optional(),
  entityType: z.string().optional(),
  entityId: z.string().optional(),
  adminId: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.string().uuid().optional(),
});

