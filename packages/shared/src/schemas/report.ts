import { z } from "zod";
import { ReportStatus } from "../enums.js";

export const createReportSchema = z.object({
  roomId: z.string().uuid("Invalid room ID"),
  reason: z.string().min(2, "Reason is required"),
  details: z.string().max(1000).optional().nullable(),
});

export const updateReportSchema = z.object({
  status: z.nativeEnum(ReportStatus),
  adminNotes: z.string().max(1000).optional().nullable(),
});

