import { z } from "zod";

export const createConversationSchema = z.object({
  roomId: z.string().uuid("Invalid room ID"),
});

export const sendMessageSchema = z.object({
  content: z.string().trim().min(1, "Message content cannot be empty").max(2000),
});

