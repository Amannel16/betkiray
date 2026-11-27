"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateNotificationPreferences = exports.getNotificationPreferences = exports.markAllNotificationsRead = exports.markNotificationRead = exports.getNotifications = void 0;
const notificationService_js_1 = require("../services/notificationService.js");
const getNotifications = async (req, res, next) => {
    try {
        const { cursor, limit } = req.query;
        const result = await notificationService_js_1.notificationService.getNotifications(req.user.id, {
            cursor: cursor,
            limit: limit ? Number(limit) : undefined,
        });
        res.status(200).json({
            success: true,
            data: result.notifications,
            unreadCount: result.unreadCount,
            nextCursor: result.nextCursor,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getNotifications = getNotifications;
const markNotificationRead = async (req, res, next) => {
    try {
        await notificationService_js_1.notificationService.markAsRead(req.params.id, req.user.id);
        res.status(200).json({
            success: true,
            message: "Notification marked as read.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.markNotificationRead = markNotificationRead;
const markAllNotificationsRead = async (req, res, next) => {
    try {
        await notificationService_js_1.notificationService.markAllAsRead(req.user.id);
        res.status(200).json({
            success: true,
            message: "All notifications marked as read.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.markAllNotificationsRead = markAllNotificationsRead;
const getNotificationPreferences = async (req, res, next) => {
    try {
        const prefs = await notificationService_js_1.notificationService.getPreferences(req.user.id);
        res.status(200).json({
            success: true,
            data: prefs,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getNotificationPreferences = getNotificationPreferences;
const updateNotificationPreferences = async (req, res, next) => {
    try {
        const updated = await notificationService_js_1.notificationService.updatePreferences(req.user.id, req.body);
        res.status(200).json({
            success: true,
            data: updated,
            message: "Notification preferences updated.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateNotificationPreferences = updateNotificationPreferences;
