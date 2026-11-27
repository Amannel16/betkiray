import { z } from "zod";

export const applyBoostSchema = z.object({
  roomId: z.string().uuid("Invalid room ID"),
  creditId: z.string().uuid().optional(),
  days: z.number().int().min(1).max(30).optional(),
});

