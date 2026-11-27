"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationRepository = exports.NotificationRepository = void 0;
const prisma_js_1 = require("../db/prisma.js");
class NotificationRepository {
    async findByUser(userId, options) {
        const { limit = 30, cursor } = options;
        const items = await prisma_js_1.prisma.notification.findMany({
            where: { userId },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
            orderBy: { createdAt: "desc" },
        });
        let nextCursor = null;
        if (items.length > limit) {
            const nextItem = items.pop();
            nextCursor = nextItem?.id ?? null;
        }
        const unreadCount = await prisma_js_1.prisma.notification.count({
            where: { userId, isRead: false },
        });
        return {
            items,
            unreadCount,
            nextCursor,
        };
    }
    async markAsRead(id, userId) {
        return prisma_js_1.prisma.notification.updateMany({
            where: { id, userId },
            data: { isRead: true },
        });
    }
    async markAllAsRead(userId) {
        return prisma_js_1.prisma.notification.updateMany({
            where: { userId, isRead: false },
            data: { isRead: true },
        });
    }
    async getPreferences(userId) {
        let prefs = await prisma_js_1.prisma.notificationPreference.findUnique({
            where: { userId },
        });
        if (!prefs) {
            prefs = await prisma_js_1.prisma.notificationPreference.create({
                data: { userId },
            });
        }
        return prefs;
    }
    async updatePreferences(userId, data) {
        return prisma_js_1.prisma.notificationPreference.upsert({
            where: { userId },
            create: { userId, ...data },
            update: data,
        });
    }
}
exports.NotificationRepository = NotificationRepository;
exports.notificationRepository = new NotificationRepository();
