"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyPhoneOtp = exports.sendPhoneOtp = void 0;
const phoneVerificationService_js_1 = require("../services/sms/phoneVerificationService.js");
const zod_1 = require("zod");
const sendOtpSchema = zod_1.z.object({
    phone: zod_1.z.string().min(9, "Phone number is too short"),
});
const verifyOtpSchema = zod_1.z.object({
    phone: zod_1.z.string().min(9, "Phone number is too short"),
    otp: zod_1.z.string().length(6, "Verification code must be 6 digits"),
});
const sendPhoneOtp = async (req, res, next) => {
    try {
        const { phone } = sendOtpSchema.parse(req.body);
        const result = await phoneVerificationService_js_1.phoneVerificationService.sendOtp(req.user.id, phone);
        res.status(200).json({
            success: true,
            message: "Verification code sent via SMS.",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.sendPhoneOtp = sendPhoneOtp;
const verifyPhoneOtp = async (req, res, next) => {
    try {
        const { phone, otp } = verifyOtpSchema.parse(req.body);
        const result = await phoneVerificationService_js_1.phoneVerificationService.verifyOtp(req.user.id, phone, otp);
        res.status(200).json({
            success: true,
            message: "Phone number verified successfully.",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.verifyPhoneOtp = verifyPhoneOtp;
