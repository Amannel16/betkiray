"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.conversationService = exports.ConversationService = void 0;
const conversationRepository_js_1 = require("../repositories/conversationRepository.js");
const messageRepository_js_1 = require("../repositories/messageRepository.js");
const roomRepository_js_1 = require("../repositories/roomRepository.js");
const prisma_js_1 = require("../db/prisma.js");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
const socket_js_1 = require("../realtime/socket.js");
class ConversationService {
    async getUserConversations(userId) {
        const list = await conversationRepository_js_1.conversationRepository.findUserConversations(userId);
        return list.map((c) => {
            const isRenter = c.renterId === userId;
            const otherUser = isRenter ? c.owner : c.renter;
            const otherRole = isRenter ? "Owner" : "Renter";
            return {
                id: c.id,
                roomId: c.roomId,
                roomTitle: c.room?.title ?? "Room Listing",
                roomPrice: c.room ? Number(c.room.price) : 0,
                roomLocation: c.room ? `${c.room.area}, ${c.room.city}` : "",
                roomImage: c.room?.images?.[0]?.url ?? null,
                otherUser: {
                    id: otherUser.id,
                    name: otherUser.name,
                    phone: otherUser.phone,
                    role: otherRole,
                },
                lastMessage: c.lastMessage,
                unreadCount: c.messages.length,
                updatedAt: c.updatedAt.toISOString(),
            };
        });
    }
    async getOrCreateConversation(roomId, renterId) {
        const room = await roomRepository_js_1.roomRepository.findById(roomId);
        if (!room) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Room listing not found.");
        }
        if (room.ownerId === renterId) {
            throw AppError_js_1.AppError.badRequest(errorCodes_js_1.ErrorCodes.VALIDATION_ERROR, "You cannot start a conversation with yourself on your own listing.");
        }
        let conversation = await conversationRepository_js_1.conversationRepository.findBetweenUsers(roomId, renterId, room.ownerId);
        if (!conversation) {
            conversation = await conversationRepository_js_1.conversationRepository.create(roomId, renterId, room.ownerId);
        }
        return conversation;
    }
    async getConversationMessages(conversationId, userId, cursor, limit, isAdmin = false) {
        const conversation = await conversationRepository_js_1.conversationRepository.findById(conversationId);
        if (!conversation) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.CONVERSATION_NOT_FOUND, "Conversation not found.");
        }
        if (conversation.renterId !== userId &&
            conversation.ownerId !== userId &&
            !isAdmin) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_INSUFFICIENT_ROLE, "You do not have access to this conversation.");
        }
        const result = await messageRepository_js_1.messageRepository.findByConversationId(conversationId, {
            cursor,
            limit,
        });
        return {
            conversation: {
                id: conversation.id,
                roomId: conversation.roomId,
                roomTitle: conversation.room?.title,
                renter: conversation.renter,
                owner: conversation.owner,
            },
            messages: result.items.map((m) => ({
                id: m.id,
                conversationId: m.conversationId,
                senderId: m.senderId,
                senderName: m.sender.name,
                content: m.content,
                isRead: m.isRead,
                createdAt: m.createdAt.toISOString(),
            })),
            nextCursor: result.nextCursor,
        };
    }
    async sendMessage(conversationId, senderId, content, isAdmin = false) {
        const conversation = await conversationRepository_js_1.conversationRepository.findById(conversationId);
        if (!conversation) {
            throw AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.CONVERSATION_NOT_FOUND, "Conversation not found.");
        }
        if (conversation.renterId !== senderId &&
            conversation.ownerId !== senderId &&
            !isAdmin) {
            throw AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_INSUFFICIENT_ROLE, "You can only send messages in your own conversations.");
        }
        const recipientId = conversation.renterId === senderId
            ? conversation.ownerId
            : conversation.renterId;
        // 1. Create message
        const message = await messageRepository_js_1.messageRepository.create({
            conversationId,
            senderId,
            content,
        });
        // 2. Update conversation's lastMessage & updatedAt
        await conversationRepository_js_1.conversationRepository.updateLastMessage(conversationId, content);
        const messagePayload = {
            id: message.id,
            conversationId,
            senderId,
            senderName: message.sender.name,
            content: message.content,
            isRead: false,
            createdAt: message.createdAt.toISOString(),
        };
        // 3. Dispatch realtime event via Socket.IO
        (0, socket_js_1.sendToUser)(recipientId, "message:new", messagePayload);
        // 4. Create in-app notification for recipient
        await prisma_js_1.prisma.notification.create({
            data: {
                userId: recipientId,
                type: "new_message",
                title: `New message from ${message.sender.name}`,
                message: content.length > 80 ? `${content.substring(0, 77)}...` : content,
                link: `/messages/${conversationId}`,
            },
        });
        // Send realtime notification pill
        (0, socket_js_1.sendToUser)(recipientId, "notification:new", {
            type: "new_message",
            title: `New message from ${message.sender.name}`,
            message: content.length > 80 ? `${content.substring(0, 77)}...` : content,
            link: `/messages/${conversationId}`,
        });
        return messagePayload;
    }
    async markMessagesRead(conversationId, userId) {
        await messageRepository_js_1.messageRepository.markAsRead(conversationId, userId);
        return { success: true };
    }
}
exports.ConversationService = ConversationService;
exports.conversationService = new ConversationService();
