"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.tokenRepository = exports.TokenRepository = void 0;
const prisma_js_1 = require("../db/prisma.js");
const crypto_1 = __importDefault(require("crypto"));
class TokenRepository {
    hashToken(token) {
        return crypto_1.default.createHash("sha256").update(token).digest("hex");
    }
    async saveRefreshToken(data) {
        const tokenHash = this.hashToken(data.token);
        return prisma_js_1.prisma.refreshToken.create({
            data: {
                userId: data.userId,
                tokenHash,
                family: data.family,
                expiresAt: data.expiresAt,
            },
        });
    }
    async findRefreshToken(token) {
        const tokenHash = this.hashToken(token);
        return prisma_js_1.prisma.refreshToken.findUnique({
            where: { tokenHash },
            include: { user: { include: { roles: true } } },
        });
    }
    async revokeRefreshToken(id) {
        return prisma_js_1.prisma.refreshToken.update({
            where: { id },
            data: { isRevoked: true },
        });
    }
    async revokeTokenFamily(family) {
        return prisma_js_1.prisma.refreshToken.updateMany({
            where: { family },
            data: { isRevoked: true },
        });
    }
    async revokeAllUserTokens(userId) {
        return prisma_js_1.prisma.refreshToken.updateMany({
            where: { userId },
            data: { isRevoked: true },
        });
    }
    async savePasswordResetToken(userId, token, expiresAt) {
        const tokenHash = this.hashToken(token);
        return prisma_js_1.prisma.passwordResetToken.create({
            data: {
                userId,
                tokenHash,
                expiresAt,
            },
        });
    }
    async findPasswordResetToken(token) {
        const tokenHash = this.hashToken(token);
        return prisma_js_1.prisma.passwordResetToken.findFirst({
            where: {
                tokenHash,
                isUsed: false,
                expiresAt: { gt: new Date() },
            },
            include: { user: true },
        });
    }
    async markPasswordResetTokenUsed(id) {
        return prisma_js_1.prisma.passwordResetToken.update({
            where: { id },
            data: { isUsed: true },
        });
    }
}
exports.TokenRepository = TokenRepository;
exports.tokenRepository = new TokenRepository();
