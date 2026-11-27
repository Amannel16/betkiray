"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = exports.UserService = void 0;
const userRepository_js_1 = require("../repositories/userRepository.js");
const prisma_js_1 = require("../db/prisma.js");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
const shared_1 = require("@yegnabet/shared");
class UserService {
    async getProfile(userId) {
        const user = await userRepository_js_1.userRepository.findById(userId);
        if (!user) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.USER_NOT_FOUND, "User profile not found.");
        }
        const roles = user.roles.map((r) => r.role);
        const priority = [shared_1.AppRole.ADMIN, shared_1.AppRole.OWNER, shared_1.AppRole.RENTER];
        const role = priority.find((r) => roles.includes(r)) ?? shared_1.AppRole.RENTER;
        return {
            id: user.id,
            email: user.email,
            name: user.name,
            phone: user.phone,
            phoneVerified: user.phoneVerified,
            avatarUrl: user.avatarUrl,
            status: user.status,
            role,
            roles,
            referralCode: user.referralCode,
            referredBy: user.referredById,
            createdAt: user.createdAt.toISOString(),
            updatedAt: user.updatedAt.toISOString(),
        };
    }
    async updateProfile(userId, data) {
        const user = await userRepository_js_1.userRepository.updateProfile(userId, data);
        return this.getProfile(user.id);
    }
    async getUserReferrals(userId) {
        const [referrals, convertedCount] = await Promise.all([
            prisma_js_1.prisma.referral.findMany({
                where: { referrerId: userId },
                include: {
                    referred: {
                        select: { id: true, name: true, createdAt: true, status: true },
                    },
                },
                orderBy: { createdAt: "desc" },
            }),
            prisma_js_1.prisma.referral.count({
                where: { referrerId: userId, status: "converted" },
            }),
        ]);
        return {
            total: referrals.length,
            converted: convertedCount,
            referrals: referrals.map((r) => ({
                id: r.id,
                referredUserName: r.referred.name,
                status: r.status,
                convertedAt: r.convertedAt?.toISOString() ?? null,
                createdAt: r.createdAt.toISOString(),
            })),
        };
    }
    async getUserRewards(userId) {
        const credits = await prisma_js_1.prisma.rewardCredit.findMany({
            where: { userId, consumed: false },
            orderBy: { createdAt: "asc" },
        });
        const totalBoostDays = credits
            .filter((c) => c.rewardType === shared_1.RewardType.BOOST_CREDIT_DAYS)
            .reduce((sum, c) => sum + c.amount, 0);
        return {
            totalBoostDays,
            rewards: credits.map((c) => ({
                id: c.id,
                rewardType: c.rewardType,
                amount: c.amount,
                reason: c.reason,
                createdAt: c.createdAt.toISOString(),
            })),
        };
    }
    async updatePushToken(userId, pushToken) {
        await prisma_js_1.prisma.user.update({
            where: { id: userId },
            data: { pushToken },
        });
        return { success: true };
    }
}
exports.UserService = UserService;
exports.userService = new UserService();
