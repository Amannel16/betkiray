"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.boostRepository = exports.BoostRepository = void 0;
const prisma_js_1 = require("../db/prisma.js");
class BoostRepository {
    async findActiveCredits(userId) {
        return prisma_js_1.prisma.rewardCredit.findMany({
            where: {
                userId,
                consumed: false,
                amount: { gt: 0 },
            },
            orderBy: { createdAt: "asc" },
        });
    }
    async findCreditById(creditId, userId) {
        return prisma_js_1.prisma.rewardCredit.findFirst({
            where: {
                id: creditId,
                userId,
                consumed: false,
            },
        });
    }
    async consumeCredit(creditId) {
        return prisma_js_1.prisma.rewardCredit.update({
            where: { id: creditId },
            data: { consumed: true },
        });
    }
    async extendRoomBoost(roomId, daysToAdd) {
        const room = await prisma_js_1.prisma.room.findUnique({ where: { id: roomId } });
        if (!room)
            return null;
        const now = new Date();
        // If room is already boosted and boost hasn't expired yet, add days to existing expiry
        const baseDate = room.boostExpiresAt && room.boostExpiresAt > now ? room.boostExpiresAt : now;
        const newExpiresAt = new Date(baseDate.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
        return prisma_js_1.prisma.room.update({
            where: { id: roomId },
            data: {
                isFeatured: true,
                boostExpiresAt: newExpiresAt,
            },
        });
    }
    async getUserRewards(userId) {
        return prisma_js_1.prisma.rewardCredit.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
        });
    }
    async getUserReferrals(userId) {
        return prisma_js_1.prisma.referral.findMany({
            where: { referrerId: userId },
            include: {
                referred: {
                    select: {
                        id: true,
                        name: true,
                        status: true,
                        createdAt: true,
                    },
                },
            },
            orderBy: { createdAt: "desc" },
        });
    }
}
exports.BoostRepository = BoostRepository;
exports.boostRepository = new BoostRepository();
