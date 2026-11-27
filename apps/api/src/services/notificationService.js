"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = exports.NotificationService = void 0;
const notificationRepository_js_1 = require("../repositories/notificationRepository.js");
const prisma_js_1 = require("../db/prisma.js");
const socket_js_1 = require("../realtime/socket.js");
class NotificationService {
    async notifyUser(userId, type, title, message, link) {
        try {
            const notification = await prisma_js_1.prisma.notification.create({
                data: {
                    userId,
                    type: type,
                    title,
                    message,
                    link: link || null,
                },
            });
            (0, socket_js_1.sendToUser)(userId, "notification:new", notification);
            return notification;
        }
        catch {
            return null;
        }
    }
    async getNotifications(userId, options) {
        const result = await notificationRepository_js_1.notificationRepository.findByUser(userId, options);
        return {
            notifications: result.items.map((n) => ({
                id: n.id,
                type: n.type,
                title: n.title,
                message: n.message,
                link: n.link,
                isRead: n.isRead,
                createdAt: n.createdAt.toISOString(),
            })),
            unreadCount: result.unreadCount,
            nextCursor: result.nextCursor,
        };
    }
    async markAsRead(id, userId) {
        await notificationRepository_js_1.notificationRepository.markAsRead(id, userId);
        return { success: true };
    }
    async markAllAsRead(userId) {
        await notificationRepository_js_1.notificationRepository.markAllAsRead(userId);
        return { success: true };
    }
    async getPreferences(userId) {
        return notificationRepository_js_1.notificationRepository.getPreferences(userId);
    }
    async updatePreferences(userId, data) {
        return notificationRepository_js_1.notificationRepository.updatePreferences(userId, data);
    }
}
exports.NotificationService = NotificationService;
exports.notificationService = new NotificationService();
