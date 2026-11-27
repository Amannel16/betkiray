"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.telegramPostRepository = exports.TelegramPostRepository = void 0;
const prisma_js_1 = require("../db/prisma.js");
const client_1 = require("@prisma/client");
class TelegramPostRepository {
    async findByRoomId(roomId) {
        return prisma_js_1.prisma.telegramPost.findFirst({
            where: { roomId },
            orderBy: { createdAt: "desc" },
        });
    }
    async create(data) {
        return prisma_js_1.prisma.telegramPost.create({
            data: {
                roomId: data.roomId,
                channelId: data.channelId,
                status: data.status ?? client_1.TelegramPostStatus.pending,
                attempts: 0,
            },
        });
    }
    async updateSuccess(id, messageIds) {
        return prisma_js_1.prisma.telegramPost.update({
            where: { id },
            data: {
                messageIds,
                status: client_1.TelegramPostStatus.posted,
                lastError: null,
                postedAt: new Date(),
            },
        });
    }
    async updateFailure(id, lastError, attempts) {
        return prisma_js_1.prisma.telegramPost.update({
            where: { id },
            data: {
                status: client_1.TelegramPostStatus.failed,
                lastError,
                attempts,
            },
        });
    }
    async recordAttempt(id, attempts) {
        return prisma_js_1.prisma.telegramPost.update({
            where: { id },
            data: {
                attempts,
            },
        });
    }
}
exports.TelegramPostRepository = TelegramPostRepository;
exports.telegramPostRepository = new TelegramPostRepository();
