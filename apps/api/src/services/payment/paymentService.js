"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentService = exports.PaymentService = void 0;
const prisma_js_1 = require("../../db/prisma.js");
const paymentGateway_js_1 = require("./paymentGateway.js");
const AppError_js_1 = require("../../errors/AppError.js");
const errorCodes_js_1 = require("../../errors/errorCodes.js");
const client_1 = require("@prisma/client");
const socket_js_1 = require("../../realtime/socket.js");
const BOOST_RATE_PER_DAY_ETB = 50; // 50 ETB / day for listing boosts
class PaymentService {
    async createBoostCheckout(params) {
        const { userId, roomId, days, provider, userEmail, userName } = params;
        if (days < 1 || days > 90) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "Boost duration must be between 1 and 90 days.");
        }
        const room = await prisma_js_1.prisma.room.findUnique({
            where: { id: roomId },
        });
        if (!room || room.deletedAt) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room not found.");
        }
        if (room.ownerId !== userId) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_OWNER, "You can only purchase boosts for your own room listings.");
        }
        const amount = days * BOOST_RATE_PER_DAY_ETB;
        const gateway = (0, paymentGateway_js_1.getPaymentGateway)(provider);
        const initResult = await gateway.initialize({
            userId,
            roomId,
            amount,
            days,
            userEmail,
            userName,
        });
        // Create pending payment record
        const payment = await prisma_js_1.prisma.payment.create({
            data: {
                userId,
                roomId,
                provider,
                transactionId: initResult.transactionId,
                amount,
                currency: "ETB",
                status: "pending",
                metadata: {
                    days,
                    roomTitle: room.title,
                },
            },
        });
        return {
            paymentId: payment.id,
            transactionId: initResult.transactionId,
            checkoutUrl: initResult.checkoutUrl,
            amount,
            currency: "ETB",
            days,
            provider,
        };
    }
    async processWebhook(providerName, headers, payload) {
        const gateway = (0, paymentGateway_js_1.getPaymentGateway)(providerName);
        const verified = await gateway.verifyWebhook(headers, payload);
        const payment = await prisma_js_1.prisma.payment.findUnique({
            where: { transactionId: verified.transactionId },
            include: { room: true },
        });
        if (!payment) {
            console.warn(`[Payment Webhook] Transaction "${verified.transactionId}" not found in DB.`);
            return { success: false, reason: "Transaction not found" };
        }
        if (payment.status === "completed") {
            return { success: true, alreadyProcessed: true };
        }
        if (verified.status === "failed") {
            await prisma_js_1.prisma.payment.update({
                where: { id: payment.id },
                data: { status: "failed" },
            });
            return { success: true, status: "failed" };
        }
        // Payment succeeded! Update status and extend listing boost
        await prisma_js_1.prisma.payment.update({
            where: { id: payment.id },
            data: {
                status: "completed",
                metadata: {
                    ...payment.metadata,
                    completedAt: new Date().toISOString(),
                },
            },
        });
        if (payment.roomId && payment.room) {
            const days = Number(payment.metadata?.days) || 3;
            const currentExpiry = payment.room.boostExpiresAt;
            const baseDate = currentExpiry && currentExpiry > new Date() ? currentExpiry : new Date();
            const newExpiry = new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);
            await prisma_js_1.prisma.room.update({
                where: { id: payment.roomId },
                data: {
                    isFeatured: true,
                    boostExpiresAt: newExpiry,
                },
            });
            // Send in-app notification & realtime event to owner
            await prisma_js_1.prisma.notification.create({
                data: {
                    userId: payment.userId,
                    type: client_1.NotificationType.reward_earned,
                    title: "Listing Boost Activated! ⚡",
                    message: `Your property "${payment.room.title}" has been boosted to top search results for ${days} days.`,
                    link: `/rooms/${payment.roomId}`,
                },
            });
            (0, socket_js_1.sendToUser)(payment.userId, "notification:new", {
                type: "reward_earned",
                title: "Listing Boost Activated! ⚡",
                roomId: payment.roomId,
            });
        }
        return { success: true, status: "completed" };
    }
    async getUserTransactions(userId) {
        return prisma_js_1.prisma.payment.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
            include: {
                room: {
                    select: { id: true, title: true, city: true, area: true },
                },
            },
        });
    }
}
exports.PaymentService = PaymentService;
exports.paymentService = new PaymentService();
