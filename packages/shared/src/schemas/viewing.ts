import { z } from "zod";
import { ViewingStatus } from "../enums.js";

export const createViewingRequestSchema = z.object({
  roomId: z.string().uuid("Invalid room ID"),
  requestedDate: z.string().min(1, "Date is required"),
  requestedTime: z.string().min(1, "Time is required"),
  message: z.string().max(500).optional().nullable(),
});

export const updateViewingStatusSchema = z.object({
  status: z.nativeEnum(ViewingStatus),
});

