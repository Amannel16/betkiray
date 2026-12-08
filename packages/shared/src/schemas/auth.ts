import { z } from "zod";
import { AppRole } from "../enums.js";

// Ethiopian phone format regex (supports +2519..., 09..., +2517..., 07...) or standard international
const phoneRegex = /^(\+251[79]\d{8}|0[79]\d{8}|\+[1-9]\d{1,14})$/;

export const registerSchema = z.object({
  email: z.string().trim().email("Invalid email address").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  phone: z.string().trim().regex(phoneRegex, "Invalid phone number format (e.g., +251912345678 or 0912345678)").optional().nullable(),
  role: z.nativeEnum(AppRole).default(AppRole.RENTER),
  referralCode: z.string().trim().max(16).optional().nullable(),
}).superRefine((data, ctx) => {
  if (data.role === AppRole.OWNER && !data.phone) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["phone"],
      message: "Contact phone is required for owners",
    });
  }
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required").optional(), // May come from cookie or body
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Invalid email address").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters long"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters long"),
});

export const verifyPhoneRequestSchema = z.object({
  phone: z.string().trim().regex(phoneRegex, "Invalid phone number format"),
});

export const verifyPhoneConfirmSchema = z.object({
  phone: z.string().trim().regex(phoneRegex, "Invalid phone number format"),
  code: z.string().length(6, "Verification code must be 6 digits"),
});

