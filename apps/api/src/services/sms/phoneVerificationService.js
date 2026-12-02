"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.phoneVerificationService = exports.PhoneVerificationService = void 0;
exports.normalizeEthiopianPhone = normalizeEthiopianPhone;
const crypto_1 = __importDefault(require("crypto"));
const prisma_js_1 = require("../../db/prisma.js");
const smsProvider_js_1 = require("./smsProvider.js");
const AppError_js_1 = require("../../errors/AppError.js");
const errorCodes_js_1 = require("../../errors/errorCodes.js");
function normalizeEthiopianPhone(phone) {
    const cleaned = phone.replace(/[\s\-\(\)]/g, "");
    if (/^\+251[79]\d{8}$/.test(cleaned)) {
        return cleaned;
    }
    if (/^251[79]\d{8}$/.test(cleaned)) {
        return `+${cleaned}`;
    }
    if (/^0[79]\d{8}$/.test(cleaned)) {
        return `+251${cleaned.slice(1)}`;
    }
    if (/^[79]\d{8}$/.test(cleaned)) {
        return `+251${cleaned}`;
    }
    throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "Invalid Ethiopian phone number. Must start with 09 or 07 (e.g., 0911223344).");
}
class PhoneVerificationService {
    hashOtp(otp) {
        return crypto_1.default.createHash("sha256").update(otp).digest("hex");
    }
    async sendOtp(userId, rawPhone) {
        const phone = normalizeEthiopianPhone(rawPhone);
        // Rate-limit: Check if an active non-expired OTP was created in the last 60 seconds
        const existing = await prisma_js_1.prisma.phoneVerification.findUnique({
            where: { phone },
        });
        if (existing && existing.createdAt > new Date(Date.now() - 60 * 1000)) {
            throw AppError_js_1.AppError.tooManyRequests(errorCodes_js_1.ErrorCodes.RATE_LIMIT_EXCEEDED, "Please wait at least 60 seconds before requesting a new verification code.");
        }
        // Generate 6-digit numeric OTP
        const otp = crypto_1.default.randomInt(100000, 999999).toString();
        const otpHash = this.hashOtp(otp);
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        await prisma_js_1.prisma.phoneVerification.upsert({
            where: { phone },
            create: {
                phone,
                otpHash,
                attempts: 0,
                expiresAt,
            },
            update: {
                otpHash,
                attempts: 0,
                expiresAt,
                createdAt: new Date(),
            },
        });
        const smsMessage = `Your Betkiray verification code is ${otp}. Valid for 10 minutes. Do not share this code.`;
        await (0, smsProvider_js_1.getSmsProvider)().sendSms(phone, smsMessage);
        return {
            success: true,
            phone,
            expiresInMinutes: 10,
        };
    }
    async verifyOtp(userId, rawPhone, otp) {
        const phone = normalizeEthiopianPhone(rawPhone);
        const record = await prisma_js_1.prisma.phoneVerification.findUnique({
            where: { phone },
        });
        if (!record) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.AUTH_INVALID_TOKEN, "No verification code requested for this phone number.");
        }
        if (record.expiresAt < new Date()) {
            await prisma_js_1.prisma.phoneVerification.delete({ where: { phone } }).catch(() => { });
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.AUTH_INVALID_TOKEN, "Verification code has expired. Please request a new one.");
        }
        if (record.attempts >= 5) {
            await prisma_js_1.prisma.phoneVerification.delete({ where: { phone } }).catch(() => { });
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.AUTH_INVALID_TOKEN, "Too many failed attempts. Please request a new verification code.");
        }
        const providedHash = this.hashOtp(otp.trim());
        if (providedHash !== record.otpHash) {
            await prisma_js_1.prisma.phoneVerification.update({
                where: { phone },
                data: { attempts: { increment: 1 } },
            });
            const remaining = 5 - (record.attempts + 1);
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.AUTH_INVALID_CREDENTIALS, `Incorrect verification code. ${remaining} attempt(s) remaining.`);
        }
        // OTP is valid! Mark user phone verified
        await prisma_js_1.prisma.user.update({
            where: { id: userId },
            data: {
                phone,
                phoneVerified: true,
            },
        });
        // Cleanup used verification record
        await prisma_js_1.prisma.phoneVerification.delete({ where: { phone } }).catch(() => { });
        return {
            success: true,
            phone,
        };
    }
}
exports.PhoneVerificationService = PhoneVerificationService;
exports.phoneVerificationService = new PhoneVerificationService();
