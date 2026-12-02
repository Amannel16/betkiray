"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminService = exports.AdminService = void 0;
const prisma_js_1 = require("../db/prisma.js");
const userRepository_js_1 = require("../repositories/userRepository.js");
const roomRepository_js_1 = require("../repositories/roomRepository.js");
const auditRepository_js_1 = require("../repositories/auditRepository.js");
const telegramPostRepository_js_1 = require("../repositories/telegramPostRepository.js");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
const shared_1 = require("@yegnabet/shared");
const socket_js_1 = require("../realtime/socket.js");
const telegramQueue_js_1 = require("../jobs/telegramQueue.js");
const telegramService_js_1 = require("./telegramService.js");
class AdminService {
    async getStats() {
        const [profiles, rooms, referrals, convertedRefs, rewards, topReferrerGroups] = await Promise.all([
            prisma_js_1.prisma.user.findMany({
                where: { deletedAt: null },
                select: { status: true },
            }),
            prisma_js_1.prisma.room.findMany({
                where: { deletedAt: null },
                select: { status: true, isAvailable: true },
            }),
            prisma_js_1.prisma.referral.count(),
            prisma_js_1.prisma.referral.count({ where: { status: "converted" } }),
            prisma_js_1.prisma.rewardCredit.count(),
            typeof prisma_js_1.prisma.referral.groupBy === "function"
                ? prisma_js_1.prisma.referral.groupBy({
                    by: ["referrerId"],
                    _count: { id: true },
                    orderBy: { _count: { id: "desc" } },
                    take: 10,
                })
                : Promise.resolve([]),
        ]);
        const topReferrerIds = (topReferrerGroups || []).map((g) => g.referrerId);
        const topUsers = topReferrerIds.length > 0 && typeof prisma_js_1.prisma.user.findMany === "function"
            ? await prisma_js_1.prisma.user.findMany({
                where: { id: { in: topReferrerIds } },
                select: { id: true, name: true, email: true },
            })
            : [];
        const convertedCounts = topReferrerIds.length > 0 && typeof prisma_js_1.prisma.referral.groupBy === "function"
            ? await prisma_js_1.prisma.referral.groupBy({
                by: ["referrerId"],
                where: { referrerId: { in: topReferrerIds }, status: "converted" },
                _count: { id: true },
            })
            : [];
        const convMap = new Map((convertedCounts || []).map((c) => [c.referrerId, c._count.id]));
        const userMap = new Map((topUsers || []).map((u) => [u.id, u]));
        const topReferrers = (topReferrerGroups || []).map((g) => {
            const u = userMap.get(g.referrerId);
            return {
                referrerId: g.referrerId,
                name: u?.name || "Unknown",
                email: u?.email || "",
                total: g._count.id,
                converted: convMap.get(g.referrerId) || 0,
            };
        });
        const userStats = {
            total: profiles.length,
            pending: profiles.filter((p) => p.status === shared_1.ApprovalStatus.PENDING).length,
            approved: profiles.filter((p) => p.status === shared_1.ApprovalStatus.APPROVED).length,
            rejected: profiles.filter((p) => p.status === shared_1.ApprovalStatus.REJECTED).length,
        };
        const roomStats = {
            total: rooms.length,
            pending: rooms.filter((r) => r.status === shared_1.ApprovalStatus.PENDING).length,
            approved: rooms.filter((r) => r.status === shared_1.ApprovalStatus.APPROVED).length,
            available: rooms.filter((r) => r.status === shared_1.ApprovalStatus.APPROVED && r.isAvailable).length,
        };
        return {
            userStats,
            roomStats,
            referralStats: {
                total: referrals,
                converted: convertedRefs,
                rewardsIssued: rewards,
                topReferrers,
            },
        };
    }
    async setUserStatus(adminId, userId, newStatus, reason, reqMeta) {
        const user = await userRepository_js_1.userRepository.findById(userId);
        if (!user) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.USER_NOT_FOUND, "User not found.");
        }
        const oldStatus = user.status;
        const updatedUser = await prisma_js_1.prisma.$transaction(async (tx) => {
            // 1. Update user status
            const updatedUser = await tx.user.update({
                where: { id: userId },
                data: {
                    status: newStatus,
                    rejectionReason: newStatus === shared_1.ApprovalStatus.REJECTED ? reason : null,
                },
                include: { roles: true },
            });
            // 2. Audit log
            await tx.auditLog.create({
                data: {
                    adminId,
                    action: `USER_STATUS_${newStatus.toUpperCase()}`,
                    entityType: "USER",
                    entityId: userId,
                    oldValues: { status: oldStatus },
                    newValues: { status: newStatus, reason: reason ?? null },
                    ipAddress: reqMeta?.ipAddress ?? null,
                    userAgent: reqMeta?.userAgent ?? null,
                },
            });
            // 3. Status change notification
            if (newStatus === shared_1.ApprovalStatus.APPROVED) {
                await tx.notification.create({
                    data: {
                        userId,
                        type: "welcome",
                        title: "Account Approved! 🎉",
                        message: "Your Betkiray account has been approved. You now have full access to listings and features.",
                        link: "/rooms",
                    },
                });
                // 4. Referral Conversion Trigger:
                // When a referred user gets approved, mark referral converted + grant 7 days boost credit to both
                const pendingRef = await tx.referral.findFirst({
                    where: { referredId: userId, status: "pending" },
                });
                if (pendingRef) {
                    await tx.referral.update({
                        where: { id: pendingRef.id },
                        data: {
                            status: "converted",
                            convertedAt: new Date(),
                        },
                    });
                    // Grant credits to referrer and referee
                    await tx.rewardCredit.createMany({
                        data: [
                            {
                                userId: pendingRef.referrerId,
                                rewardType: "boost_credit_days",
                                amount: shared_1.REFERRAL_REWARD_DAYS,
                                reason: "Referral converted (User approved)",
                            },
                            {
                                userId: pendingRef.referredId,
                                rewardType: "boost_credit_days",
                                amount: shared_1.REFERRAL_REWARD_DAYS,
                                reason: "Signed up via referral code",
                            },
                        ],
                    });
                    // Notify both parties
                    await tx.notification.createMany({
                        data: [
                            {
                                userId: pendingRef.referrerId,
                                type: "referral_success",
                                title: "Referral Converted! 🎁",
                                message: "Someone you invited was just approved. You received 7 days of free listing boost credit!",
                                link: "/profile",
                            },
                            {
                                userId: pendingRef.referredId,
                                type: "reward_earned",
                                title: "Welcome Reward! 🎁",
                                message: "You received 7 days of free listing boost credit for joining via referral.",
                                link: "/profile",
                            },
                        ],
                    });
                }
            }
            else if (newStatus === shared_1.ApprovalStatus.REJECTED) {
                await tx.notification.create({
                    data: {
                        userId,
                        type: "welcome",
                        title: "Account Application Not Approved",
                        message: reason ? `Your account review was not approved: ${reason}` : "Your account application was not approved. Please contact support.",
                        link: "/profile",
                    },
                });
            }
            return updatedUser;
        });
        // Realtime dispatches
        if (newStatus === shared_1.ApprovalStatus.APPROVED) {
            (0, socket_js_1.sendToUser)(userId, "notification:new", {
                type: "welcome",
                title: "Account Approved! 🎉",
                message: "Your Betkiray account has been approved.",
            });
        }
        return updatedUser;
    }
    async setRoomStatus(adminId, roomId, newStatus, reason, reqMeta) {
        const room = await roomRepository_js_1.roomRepository.findById(roomId);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        const oldStatus = room.status;
        const updated = await prisma_js_1.prisma.$transaction(async (tx) => {
            const roomUpdated = await tx.room.update({
                where: { id: roomId },
                data: {
                    status: newStatus,
                    rejectionReason: newStatus === shared_1.ApprovalStatus.REJECTED ? reason : null,
                },
            });
            // Audit log
            await tx.auditLog.create({
                data: {
                    adminId,
                    action: `ROOM_STATUS_${newStatus.toUpperCase()}`,
                    entityType: "ROOM",
                    entityId: roomId,
                    oldValues: { status: oldStatus },
                    newValues: { status: newStatus, reason: reason ?? null },
                    ipAddress: reqMeta?.ipAddress ?? null,
                    userAgent: reqMeta?.userAgent ?? null,
                },
            });
            // Owner notification
            if (newStatus === shared_1.ApprovalStatus.APPROVED) {
                await tx.notification.create({
                    data: {
                        userId: room.ownerId,
                        type: "listing_approved",
                        title: "Listing Approved! 🏠",
                        message: `Your listing "${room.title}" has been approved and is now live.`,
                        link: `/rooms/${room.id}`,
                    },
                });
            }
            else if (newStatus === shared_1.ApprovalStatus.REJECTED) {
                await tx.notification.create({
                    data: {
                        userId: room.ownerId,
                        type: "listing_rejected",
                        title: "Listing Not Approved",
                        message: reason
                            ? `Your listing "${room.title}" was rejected: ${reason}`
                            : `Your listing "${room.title}" was not approved. Contact support for details.`,
                        link: "/owner",
                    },
                });
            }
            return roomUpdated;
        });
        // Async background & Realtime triggers outside transaction
        if (newStatus === shared_1.ApprovalStatus.APPROVED) {
            (0, socket_js_1.sendToUser)(room.ownerId, "notification:new", {
                type: "listing_approved",
                title: "Listing Approved! 🏠",
                message: `Your listing "${room.title}" has been approved and is now live.`,
                link: `/rooms/${room.id}`,
            });
            (0, socket_js_1.broadcastEvent)("room:status_changed", {
                roomId: room.id,
                status: shared_1.ApprovalStatus.APPROVED,
            });
            // Background broadcast to Telegram channel
            await (0, telegramQueue_js_1.enqueueTelegramJob)("POST_ROOM", { roomId: room.id });
        }
        else if (newStatus === shared_1.ApprovalStatus.REJECTED) {
            (0, socket_js_1.sendToUser)(room.ownerId, "notification:new", {
                type: "listing_rejected",
                title: "Listing Not Approved",
                message: reason || "Your listing was not approved.",
                link: "/owner",
            });
            (0, socket_js_1.broadcastEvent)("room:status_changed", {
                roomId: room.id,
                status: shared_1.ApprovalStatus.REJECTED,
            });
            // Background delete from Telegram channel if previously posted
            await (0, telegramQueue_js_1.enqueueTelegramJob)("DELETE_ROOM", { roomId: room.id });
        }
        return updated;
    }
    async repostRoomToTelegram(adminId, roomId) {
        const room = await roomRepository_js_1.roomRepository.findById(roomId);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        if (room.status !== shared_1.ApprovalStatus.APPROVED) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "Cannot post room to Telegram: listing is not in approved status.");
        }
        // Direct posting attempt
        const result = await telegramService_js_1.telegramService.postRoom(roomId);
        // Audit log
        await auditRepository_js_1.auditRepository.createLog({
            adminId,
            action: "TELEGRAM_REPOST",
            entityType: "ROOM",
            entityId: roomId,
            newValues: { messageIds: result.messageIds },
        });
        return result;
    }
    async getRoomTelegramStatus(roomId) {
        const postRecord = await telegramPostRepository_js_1.telegramPostRepository.findByRoomId(roomId);
        if (!postRecord) {
            return { status: "not_posted", attempts: 0, lastError: null, messageIds: [] };
        }
        return {
            id: postRecord.id,
            status: postRecord.status,
            channelId: postRecord.channelId,
            messageIds: postRecord.messageIds,
            attempts: postRecord.attempts,
            lastError: postRecord.lastError,
            postedAt: postRecord.postedAt,
        };
    }
    async getAuditLogs(query) {
        return auditRepository_js_1.auditRepository.findLogs(query);
    }
}
exports.AdminService = AdminService;
exports.adminService = new AdminService();
