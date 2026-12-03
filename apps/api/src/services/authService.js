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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = exports.AuthService = void 0;
const argon2 = __importStar(require("argon2"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const node_crypto_1 = require("node:crypto");
const env_js_1 = require("../config/env.js");
const userRepository_js_1 = require("../repositories/userRepository.js");
const tokenRepository_js_1 = require("../repositories/tokenRepository.js");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
const shared_1 = require("@yegnabet/shared");
class AuthService {
    generateAccessToken(userId, email) {
        return jsonwebtoken_1.default.sign({ userId, email }, env_js_1.env.JWT_ACCESS_SECRET, {
            expiresIn: env_js_1.env.JWT_ACCESS_EXPIRES_IN,
        });
    }
    generateRefreshTokenString() {
        return crypto_1.default.randomBytes(40).toString("hex");
    }
    async register(dto) {
        const existing = await userRepository_js_1.userRepository.findByEmail(dto.email);
        if (existing) {
            throw AppError_js_1.AppError.conflict(errorCodes_js_1.ErrorCodes.AUTH_EMAIL_EXISTS, "An account with this email address already exists.");
        }
        let referredById = null;
        if (dto.referralCode) {
            const referrer = await userRepository_js_1.userRepository.findByReferralCode(dto.referralCode);
            if (referrer) {
                referredById = referrer.id;
            }
        }
        const passwordHash = await argon2.hash(dto.password, { type: argon2.argon2id });
        // Ensure referral code is unique
        let referralCode = (0, shared_1.generateReferralCode)();
        let collision = await userRepository_js_1.userRepository.findByReferralCode(referralCode);
        while (collision) {
            referralCode = (0, shared_1.generateReferralCode)();
            collision = await userRepository_js_1.userRepository.findByReferralCode(referralCode);
        }
        const user = await userRepository_js_1.userRepository.create({
            email: dto.email,
            passwordHash,
            name: dto.name,
            phone: dto.phone,
            role: dto.role,
            referralCode,
            referredById,
        });
        const accessToken = this.generateAccessToken(user.id, user.email);
        const refreshToken = this.generateRefreshTokenString();
        const family = (0, node_crypto_1.randomUUID)();
        const expiresAt = new Date(Date.now() + env_js_1.env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
        await tokenRepository_js_1.tokenRepository.saveRefreshToken({
            userId: user.id,
            token: refreshToken,
            family,
            expiresAt,
        });
        const roles = user.roles.map((r) => r.role);
        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                phone: user.phone,
                status: user.status,
                role: dto.role,
                roles,
                referralCode: user.referralCode,
            },
            accessToken,
            refreshToken,
        };
    }
    async login(dto) {
        const user = await userRepository_js_1.userRepository.findByEmail(dto.email);
        if (!user) {
            throw AppError_js_1.AppError.unauthorized(errorCodes_js_1.ErrorCodes.AUTH_INVALID_CREDENTIALS, "Invalid email or password.");
        }
        const validPassword = await argon2.verify(user.passwordHash, dto.password);
        if (!validPassword) {
            throw AppError_js_1.AppError.unauthorized(errorCodes_js_1.ErrorCodes.AUTH_INVALID_CREDENTIALS, "Invalid email or password.");
        }
        const accessToken = this.generateAccessToken(user.id, user.email);
        const refreshToken = this.generateRefreshTokenString();
        const family = (0, node_crypto_1.randomUUID)();
        const expiresAt = new Date(Date.now() + env_js_1.env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
        await tokenRepository_js_1.tokenRepository.saveRefreshToken({
            userId: user.id,
            token: refreshToken,
            family,
            expiresAt,
        });
        const roles = user.roles.map((r) => r.role);
        const priority = [shared_1.AppRole.ADMIN, shared_1.AppRole.OWNER, shared_1.AppRole.RENTER];
        const primaryRole = priority.find((r) => roles.includes(r)) ?? shared_1.AppRole.RENTER;
        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                phone: user.phone,
                status: user.status,
                role: primaryRole,
                roles,
                referralCode: user.referralCode,
            },
            accessToken,
            refreshToken,
        };
    }
    async refreshToken(rawRefreshToken) {
        if (!rawRefreshToken || typeof rawRefreshToken !== "string") {
            throw AppError_js_1.AppError.unauthorized(errorCodes_js_1.ErrorCodes.AUTH_INVALID_TOKEN, "Invalid refresh token.");
        }
        const storedToken = await tokenRepository_js_1.tokenRepository.findRefreshToken(rawRefreshToken);
        if (!storedToken) {
            throw AppError_js_1.AppError.unauthorized(errorCodes_js_1.ErrorCodes.AUTH_INVALID_TOKEN, "Invalid refresh token.");
        }
        // Reuse detection: If token is already revoked, someone is replaying an old token!
        // Revoke the entire family to protect the compromised user account.
        if (storedToken.isRevoked) {
            await tokenRepository_js_1.tokenRepository.revokeTokenFamily(storedToken.family);
            throw AppError_js_1.AppError.unauthorized(errorCodes_js_1.ErrorCodes.AUTH_TOKEN_REUSED, "Refresh token reuse detected. All sessions in this family have been revoked.");
        }
        // Check expiration
        if (new Date() > storedToken.expiresAt) {
            await tokenRepository_js_1.tokenRepository.revokeRefreshToken(storedToken.id);
            throw AppError_js_1.AppError.unauthorized(errorCodes_js_1.ErrorCodes.AUTH_TOKEN_EXPIRED, "Refresh token has expired. Please sign in again.");
        }
        // Rotate token: revoke current token and create a new one in the same family
        await tokenRepository_js_1.tokenRepository.revokeRefreshToken(storedToken.id);
        const user = storedToken.user;
        if (user.deletedAt) {
            throw AppError_js_1.AppError.unauthorized(errorCodes_js_1.ErrorCodes.AUTH_UNAUTHORIZED, "User account no longer exists.");
        }
        const newAccessToken = this.generateAccessToken(user.id, user.email);
        const newRefreshToken = this.generateRefreshTokenString();
        const expiresAt = new Date(Date.now() + env_js_1.env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
        await tokenRepository_js_1.tokenRepository.saveRefreshToken({
            userId: user.id,
            token: newRefreshToken,
            family: storedToken.family, // keep same family
            expiresAt,
        });
        const roles = user.roles.map((r) => r.role);
        const priority = [shared_1.AppRole.ADMIN, shared_1.AppRole.OWNER, shared_1.AppRole.RENTER];
        const primaryRole = priority.find((r) => roles.includes(r)) ?? shared_1.AppRole.RENTER;
        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                phone: user.phone,
                status: user.status,
                role: primaryRole,
                roles,
                referralCode: user.referralCode,
            },
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
        };
    }
    async logout(rawRefreshToken) {
        if (rawRefreshToken) {
            const stored = await tokenRepository_js_1.tokenRepository.findRefreshToken(rawRefreshToken);
            if (stored) {
                await tokenRepository_js_1.tokenRepository.revokeRefreshToken(stored.id);
            }
        }
    }
    async logoutAll(userId) {
        await tokenRepository_js_1.tokenRepository.revokeAllUserTokens(userId);
    }
    async forgotPassword(email) {
        const user = await userRepository_js_1.userRepository.findByEmail(email);
        if (!user) {
            // Don't disclose whether email exists
            return;
        }
        const resetToken = crypto_1.default.randomBytes(32).toString("hex");
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
        await tokenRepository_js_1.tokenRepository.savePasswordResetToken(user.id, resetToken, expiresAt);
        // In production, dispatch email here. In dev/test, return token for verification
        return resetToken;
    }
    async resetPassword(dto) {
        const record = await tokenRepository_js_1.tokenRepository.findPasswordResetToken(dto.token);
        if (!record) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.AUTH_INVALID_TOKEN, "Password reset token is invalid or has expired.");
        }
        const passwordHash = await argon2.hash(dto.newPassword, { type: argon2.argon2id });
        await userRepository_js_1.userRepository.updatePassword(record.userId, passwordHash);
        await tokenRepository_js_1.tokenRepository.markPasswordResetTokenUsed(record.id);
        await tokenRepository_js_1.tokenRepository.revokeAllUserTokens(record.userId);
    }
    async changePassword(userId, dto) {
        const user = await userRepository_js_1.userRepository.findById(userId);
        if (!user) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.USER_NOT_FOUND, "User not found.");
        }
        const valid = await argon2.verify(user.passwordHash, dto.currentPassword);
        if (!valid) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.AUTH_INVALID_CREDENTIALS, "Current password is incorrect.");
        }
        const newHash = await argon2.hash(dto.newPassword, { type: argon2.argon2id });
        await userRepository_js_1.userRepository.updatePassword(userId, newHash);
        await tokenRepository_js_1.tokenRepository.revokeAllUserTokens(userId);
    }
}
exports.AuthService = AuthService;
exports.authService = new AuthService();
