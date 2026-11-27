"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController = __importStar(require("../controllers/authController.js"));
const phoneVerificationController_js_1 = require("../controllers/phoneVerificationController.js");
const validate_js_1 = require("../middleware/validate.js");
const auth_js_1 = require("../middleware/auth.js");
const rateLimiter_js_1 = require("../middleware/rateLimiter.js");
const shared_1 = require("@yegnabet/shared");
const router = (0, express_1.Router)();
router.post("/register", rateLimiter_js_1.authRateLimiter, (0, validate_js_1.validate)({ body: shared_1.registerSchema }), authController.register);
router.post("/login", rateLimiter_js_1.authRateLimiter, (0, validate_js_1.validate)({ body: shared_1.loginSchema }), authController.login);
router.post("/refresh", (0, validate_js_1.validate)({ body: shared_1.refreshTokenSchema }), authController.refresh);
router.post("/logout", authController.logout);
router.post("/logout-all", auth_js_1.authenticate, authController.logoutAll);
router.get("/me", auth_js_1.authenticate, authController.me);
router.post("/forgot-password", rateLimiter_js_1.authRateLimiter, (0, validate_js_1.validate)({ body: shared_1.forgotPasswordSchema }), authController.forgotPassword);
router.post("/reset-password", rateLimiter_js_1.authRateLimiter, (0, validate_js_1.validate)({ body: shared_1.resetPasswordSchema }), authController.resetPassword);
router.post("/change-password", auth_js_1.authenticate, (0, validate_js_1.validate)({ body: shared_1.changePasswordSchema }), authController.changePassword);
router.post("/phone/send-otp", auth_js_1.authenticate, rateLimiter_js_1.authRateLimiter, phoneVerificationController_js_1.sendPhoneOtp);
router.post("/phone/verify-otp", auth_js_1.authenticate, rateLimiter_js_1.authRateLimiter, phoneVerificationController_js_1.verifyPhoneOtp);
exports.default = router;
