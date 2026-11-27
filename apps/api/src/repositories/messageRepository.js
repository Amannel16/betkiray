"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.messageRepository = exports.MessageRepository = void 0;
const prisma_js_1 = require("../db/prisma.js");
class MessageRepository {
    async findByConversationId(conversationId, options) {
        const { cursor, limit = 50 } = options;
        const messages = await prisma_js_1.prisma.message.findMany({
            where: { conversationId },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
            orderBy: { createdAt: "asc" },
            include: {
                sender: {
                    select: { id: true, name: true },
                },
            },
        });
        let nextCursor = null;
        if (messages.length > limit) {
            const nextItem = messages.pop();
            nextCursor = nextItem?.id ?? null;
        }
        return {
            items: messages,
            nextCursor,
        };
    }
    async create(data) {
        return prisma_js_1.prisma.message.create({
            data: {
                conversationId: data.conversationId,
                senderId: data.senderId,
                content: data.content,
            },
            include: {
                sender: {
                    select: { id: true, name: true },
                },
            },
        });
    }
    async markAsRead(conversationId, currentUserId) {
        return prisma_js_1.prisma.message.updateMany({
            where: {
                conversationId,
                isRead: false,
                senderId: { not: currentUserId },
            },
            data: {
                isRead: true,
                readAt: new Date(),
            },
        });
    }
    async countUnread(userId) {
        return prisma_js_1.prisma.message.count({
            where: {
                isRead: false,
                senderId: { not: userId },
                conversation: {
                    OR: [{ renterId: userId }, { ownerId: userId }],
                },
            },
        });
    }
}
exports.MessageRepository = MessageRepository;
exports.messageRepository = new MessageRepository();
