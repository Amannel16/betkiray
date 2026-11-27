"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.conversationRepository = exports.ConversationRepository = void 0;
const prisma_js_1 = require("../db/prisma.js");
class ConversationRepository {
    async findUserConversations(userId) {
        return prisma_js_1.prisma.conversation.findMany({
            where: {
                OR: [{ renterId: userId }, { ownerId: userId }],
            },
            include: {
                room: {
                    select: {
                        id: true,
                        title: true,
                        price: true,
                        city: true,
                        area: true,
                        images: {
                            take: 1,
                            orderBy: { displayOrder: "asc" },
                        },
                    },
                },
                renter: {
                    select: { id: true, name: true, phone: true },
                },
                owner: {
                    select: { id: true, name: true, phone: true },
                },
                messages: {
                    where: {
                        isRead: false,
                        senderId: { not: userId },
                    },
                    select: { id: true },
                },
            },
            orderBy: { updatedAt: "desc" },
        });
    }
    async findById(id) {
        return prisma_js_1.prisma.conversation.findUnique({
            where: { id },
            include: {
                room: {
                    select: {
                        id: true,
                        title: true,
                        price: true,
                        city: true,
                        area: true,
                        images: { take: 1, orderBy: { displayOrder: "asc" } },
                    },
                },
                renter: { select: { id: true, name: true, phone: true } },
                owner: { select: { id: true, name: true, phone: true } },
            },
        });
    }
    async findBetweenUsers(roomId, renterId, ownerId) {
        return prisma_js_1.prisma.conversation.findUnique({
            where: {
                roomId_renterId_ownerId: {
                    roomId,
                    renterId,
                    ownerId,
                },
            },
        });
    }
    async create(roomId, renterId, ownerId) {
        return prisma_js_1.prisma.conversation.create({
            data: {
                roomId,
                renterId,
                ownerId,
            },
            include: {
                room: { select: { id: true, title: true } },
                renter: { select: { id: true, name: true } },
                owner: { select: { id: true, name: true } },
            },
        });
    }
    async updateLastMessage(id, lastMessage) {
        return prisma_js_1.prisma.conversation.update({
            where: { id },
            data: {
                lastMessage,
                updatedAt: new Date(),
            },
        });
    }
}
exports.ConversationRepository = ConversationRepository;
exports.conversationRepository = new ConversationRepository();
