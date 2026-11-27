"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const conversationService_js_1 = require("../src/services/conversationService.js");
const conversationRepository_js_1 = require("../src/repositories/conversationRepository.js");
const messageRepository_js_1 = require("../src/repositories/messageRepository.js");
const roomRepository_js_1 = require("../src/repositories/roomRepository.js");
const prisma_js_1 = require("../src/db/prisma.js");
(0, node_test_1.describe)("ConversationService", () => {
    let conversationService;
    (0, node_test_1.beforeEach)(() => {
        conversationService = new conversationService_js_1.ConversationService();
    });
    (0, node_test_1.describe)("getOrCreateConversation", () => {
        (0, node_test_1.it)("should create new conversation between renter and room owner", async () => {
            roomRepository_js_1.roomRepository.findById = async () => ({
                id: "room-101",
                ownerId: "owner-999",
            });
            conversationRepository_js_1.conversationRepository.findBetweenUsers = async () => null;
            let createdWith = null;
            conversationRepository_js_1.conversationRepository.create = async (rId, rtrId, ownId) => {
                createdWith = { rId, rtrId, ownId };
                return {
                    id: "conv-new",
                    roomId: rId,
                    renterId: rtrId,
                    ownerId: ownId,
                };
            };
            const conv = await conversationService.getOrCreateConversation("room-101", "renter-123");
            node_assert_1.default.strictEqual(conv.id, "conv-new");
            node_assert_1.default.deepStrictEqual(createdWith, {
                rId: "room-101",
                rtrId: "renter-123",
                ownId: "owner-999",
            });
        });
        (0, node_test_1.it)("should prevent room owner from starting a conversation with themselves", async () => {
            roomRepository_js_1.roomRepository.findById = async () => ({
                id: "room-101",
                ownerId: "user-same",
            });
            await node_assert_1.default.rejects(async () => {
                await conversationService.getOrCreateConversation("room-101", "user-same");
            }, {
                name: "AppError",
                message: /cannot start a conversation with yourself/i,
            });
        });
    });
    (0, node_test_1.describe)("sendMessage", () => {
        (0, node_test_1.it)("should persist message, update conversation, and notify recipient", async () => {
            conversationRepository_js_1.conversationRepository.findById = async () => ({
                id: "conv-1",
                roomId: "room-101",
                renterId: "renter-1",
                ownerId: "owner-1",
            });
            messageRepository_js_1.messageRepository.create = async (data) => ({
                id: "msg-1",
                conversationId: data.conversationId,
                senderId: data.senderId,
                content: data.content,
                isRead: false,
                createdAt: new Date("2026-01-01T12:00:00Z"),
                sender: { name: "Abebe Renter" },
            });
            let updatedLastMsg = "";
            conversationRepository_js_1.conversationRepository.updateLastMessage = async (_id, text) => {
                updatedLastMsg = text;
            };
            let notificationCreated = null;
            prisma_js_1.prisma.notification = {
                create: async (args) => {
                    notificationCreated = args.data;
                },
            };
            const result = await conversationService.sendMessage("conv-1", "renter-1", "Hello, is this room still available?");
            node_assert_1.default.strictEqual(result.id, "msg-1");
            node_assert_1.default.strictEqual(result.content, "Hello, is this room still available?");
            node_assert_1.default.strictEqual(updatedLastMsg, "Hello, is this room still available?");
            node_assert_1.default.strictEqual(notificationCreated.userId, "owner-1"); // recipient is owner
            node_assert_1.default.strictEqual(notificationCreated.type, "new_message");
        });
        (0, node_test_1.it)("should forbid non-participants from sending messages", async () => {
            conversationRepository_js_1.conversationRepository.findById = async () => ({
                id: "conv-1",
                renterId: "renter-1",
                ownerId: "owner-1",
            });
            await node_assert_1.default.rejects(async () => {
                await conversationService.sendMessage("conv-1", "stranger-user", "Hacked!");
            }, {
                name: "AppError",
                message: /only send messages in your own/i,
            });
        });
    });
});
