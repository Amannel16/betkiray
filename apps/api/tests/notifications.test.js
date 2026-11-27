"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const notificationService_js_1 = require("../src/services/notificationService.js");
const notificationRepository_js_1 = require("../src/repositories/notificationRepository.js");
(0, node_test_1.describe)("NotificationService", () => {
    let notificationService;
    (0, node_test_1.beforeEach)(() => {
        notificationService = new notificationService_js_1.NotificationService();
    });
    (0, node_test_1.describe)("getNotifications", () => {
        (0, node_test_1.it)("should return notifications list and unread count", async () => {
            notificationRepository_js_1.notificationRepository.findByUser = async () => ({
                items: [
                    {
                        id: "notif-1",
                        type: "welcome",
                        title: "Welcome to YegnaBet",
                        message: "Glad to have you!",
                        link: "/rooms",
                        isRead: false,
                        createdAt: new Date("2026-01-01T00:00:00Z"),
                    },
                ],
                unreadCount: 1,
                nextCursor: null,
            });
            const result = await notificationService.getNotifications("user-1", {});
            node_assert_1.default.strictEqual(result.notifications.length, 1);
            node_assert_1.default.strictEqual(result.unreadCount, 1);
            node_assert_1.default.strictEqual(result.notifications[0].title, "Welcome to YegnaBet");
            node_assert_1.default.strictEqual(result.notifications[0].isRead, false);
        });
    });
    (0, node_test_1.describe)("markAsRead & markAllAsRead", () => {
        (0, node_test_1.it)("should mark notifications as read", async () => {
            let markedId = "";
            notificationRepository_js_1.notificationRepository.markAsRead = async (id) => {
                markedId = id;
            };
            let markAllCalled = false;
            notificationRepository_js_1.notificationRepository.markAllAsRead = async () => {
                markAllCalled = true;
            };
            await notificationService.markAsRead("notif-1", "user-1");
            node_assert_1.default.strictEqual(markedId, "notif-1");
            await notificationService.markAllAsRead("user-1");
            node_assert_1.default.strictEqual(markAllCalled, true);
        });
    });
    (0, node_test_1.describe)("preferences", () => {
        (0, node_test_1.it)("should fetch and update notification preferences", async () => {
            notificationRepository_js_1.notificationRepository.getPreferences = async (uId) => ({
                userId: uId,
                listing_approved_in_app: true,
                listing_approved_email: false,
            });
            const prefs = await notificationService.getPreferences("user-1");
            node_assert_1.default.strictEqual(prefs.listing_approved_in_app, true);
            node_assert_1.default.strictEqual(prefs.listing_approved_email, false);
            let savedData = null;
            notificationRepository_js_1.notificationRepository.updatePreferences = async (_uId, data) => {
                savedData = data;
                return { userId: "user-1", ...data };
            };
            await notificationService.updatePreferences("user-1", {
                listing_approved_email: true,
            });
            node_assert_1.default.strictEqual(savedData.listing_approved_email, true);
        });
    });
});
