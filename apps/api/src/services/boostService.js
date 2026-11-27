"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.boostService = exports.BoostService = void 0;
const boostRepository_js_1 = require("../repositories/boostRepository.js");
const roomRepository_js_1 = require("../repositories/roomRepository.js");
const userRepository_js_1 = require("../repositories/userRepository.js");
const prisma_js_1 = require("../db/prisma.js");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
const shared_1 = require("@yegnabet/shared");
class BoostService {
    async applyRewardCredit(ownerId, roomId, creditId, requestedDays) {
        const room = await roomRepository_js_1.roomRepository.findById(roomId);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        if (room.ownerId !== ownerId) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER, "You can only boost your own listings.");
        }
        if (room.status !== shared_1.ApprovalStatus.APPROVED) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "Only approved listings can be boosted.");
        }
        return prisma_js_1.prisma.$transaction(async (tx) => {
            let creditToConsume = null;
            if (creditId) {
                creditToConsume = await tx.rewardCredit.findFirst({
                    where: { id: creditId, userId: ownerId, consumed: false },
                });
            }
            else {
                // Pick earliest unconsumed credit
                creditToConsume = await tx.rewardCredit.findFirst({
                    where: { userId: ownerId, consumed: false, amount: { gt: 0 } },
                    orderBy: { createdAt: "asc" },
                });
            }
            if (!creditToConsume) {
                throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "No available reward credits to apply. Invite friends or purchase a boost.");
            }
            const days = requestedDays ?? creditToConsume.amount;
            // Mark credit consumed
            await tx.rewardCredit.update({
                where: { id: creditToConsume.id },
                data: { consumed: true },
            });
            // Extend room boost
            const now = new Date();
            const baseDate = room.boostExpiresAt && room.boostExpiresAt > now ? room.boostExpiresAt : now;
            const boostExpiresAt = new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);
            const updatedRoom = await tx.room.update({
                where: { id: roomId },
                data: {
                    isFeatured: true,
                    boostExpiresAt,
                },
            });
            // Notification
            await tx.notification.create({
                data: {
                    userId: ownerId,
                    type: "reward_earned",
                    title: "Listing Boost Activated! 🚀",
                    message: `Your listing "${room.title}" is now featured until ${boostExpiresAt.toLocaleDateString()}.`,
                    link: `/rooms/${roomId}`,
                },
            });
            return {
                success: true,
                roomId: updatedRoom.id,
                isFeatured: updatedRoom.isFeatured,
                boostExpiresAt: updatedRoom.boostExpiresAt?.toISOString(),
                daysApplied: days,
            };
        });
    }
    async getUserRewards(userId) {
        const credits = await boostRepository_js_1.boostRepository.getUserRewards(userId);
        const activeBalance = credits
            .filter((c) => !c.consumed)
            .reduce((sum, c) => sum + c.amount, 0);
        return {
            activeBalanceDays: activeBalance,
            credits: credits.map((c) => ({
                id: c.id,
                rewardType: c.rewardType,
                amount: c.amount,
                reason: c.reason,
                consumed: c.consumed,
                createdAt: c.createdAt.toISOString(),
            })),
        };
    }
    async getUserReferrals(userId) {
        const user = await userRepository_js_1.userRepository.findById(userId);
        if (!user) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.USER_NOT_FOUND, "User not found.");
        }
        const referrals = await boostRepository_js_1.boostRepository.getUserReferrals(userId);
        const convertedCount = referrals.filter((r) => r.status === "converted").length;
        const pendingCount = referrals.filter((r) => r.status === "pending").length;
        return {
            referralCode: user.referralCode,
            referralLink: `https://yegnabet.com/register?ref=${user.referralCode}`,
            stats: {
                total: referrals.length,
                converted: convertedCount,
                pending: pendingCount,
                totalRewardDaysEarned: convertedCount * 7,
            },
            referrals: referrals.map((r) => ({
                id: r.id,
                referredUserName: r.referred?.name ?? "Referred User",
                status: r.status,
                convertedAt: r.convertedAt?.toISOString() ?? null,
                createdAt: r.createdAt.toISOString(),
            })),
        };
    }
}
exports.BoostService = BoostService;
exports.boostService = new BoostService();
