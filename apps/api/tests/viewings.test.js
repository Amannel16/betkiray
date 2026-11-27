"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const viewingService_js_1 = require("../src/services/viewingService.js");
const viewingRepository_js_1 = require("../src/repositories/viewingRepository.js");
const roomRepository_js_1 = require("../src/repositories/roomRepository.js");
const prisma_js_1 = require("../src/db/prisma.js");
const shared_1 = require("@yegnabet/shared");
(0, node_test_1.describe)("ViewingService", () => {
    let viewingService;
    (0, node_test_1.beforeEach)(() => {
        viewingService = new viewingService_js_1.ViewingService();
    });
    (0, node_test_1.describe)("createRequest", () => {
        (0, node_test_1.it)("should create a tour request and notify listing owner", async () => {
            roomRepository_js_1.roomRepository.findById = async () => ({
                id: "room-abc",
                title: "Bole Studio",
                ownerId: "owner-555",
            });
            let createdData = null;
            viewingRepository_js_1.viewingRepository.create = async (data) => {
                createdData = data;
                return {
                    id: "viewing-1",
                    userId: data.userId,
                    roomId: data.roomId,
                    requestedDate: data.requestedDate,
                    requestedTime: data.requestedTime,
                    status: "pending",
                    user: { name: "Dawit Renter" },
                };
            };
            let notificationData = null;
            prisma_js_1.prisma.notification = {
                create: async (args) => {
                    notificationData = args.data;
                },
            };
            const result = await viewingService.createRequest("renter-999", {
                roomId: "room-abc",
                requestedDate: "2026-12-01",
                requestedTime: "14:00",
                message: "Can I bring my friend?",
            });
            node_assert_1.default.strictEqual(result.id, "viewing-1");
            node_assert_1.default.strictEqual(createdData.roomId, "room-abc");
            node_assert_1.default.strictEqual(notificationData.userId, "owner-555");
            node_assert_1.default.strictEqual(notificationData.type, "viewing_request");
        });
        (0, node_test_1.it)("should prevent room owners from booking tours on their own rooms", async () => {
            roomRepository_js_1.roomRepository.findById = async () => ({
                id: "room-abc",
                ownerId: "owner-self",
            });
            await node_assert_1.default.rejects(async () => {
                await viewingService.createRequest("owner-self", {
                    roomId: "room-abc",
                    requestedDate: "2026-12-01",
                    requestedTime: "10:00",
                });
            }, {
                name: "AppError",
                message: /cannot request a viewing tour for your own/i,
            });
        });
    });
    (0, node_test_1.describe)("updateStatus", () => {
        (0, node_test_1.it)("should allow listing owner to accept tour and notify renter", async () => {
            viewingRepository_js_1.viewingRepository.findById = async () => ({
                id: "viewing-1",
                status: "pending",
                room: { id: "room-abc", title: "Bole Studio", ownerId: "owner-555" },
                user: { id: "renter-999", name: "Dawit Renter" },
            });
            let updatedStatus = "";
            viewingRepository_js_1.viewingRepository.updateStatus = async (_id, status) => {
                updatedStatus = status;
                return { id: "viewing-1", status };
            };
            let notificationData = null;
            prisma_js_1.prisma.notification = {
                create: async (args) => {
                    notificationData = args.data;
                },
            };
            const result = await viewingService.updateStatus("viewing-1", "owner-555", shared_1.ViewingStatus.ACCEPTED);
            node_assert_1.default.strictEqual(updatedStatus, "accepted");
            node_assert_1.default.strictEqual(result.status, "accepted");
            node_assert_1.default.strictEqual(notificationData.userId, "renter-999");
            node_assert_1.default.strictEqual(notificationData.type, "viewing_status");
            node_assert_1.default.ok(notificationData.title.includes("Accepted"));
        });
        (0, node_test_1.it)("should forbid non-owner user from accepting tour", async () => {
            viewingRepository_js_1.viewingRepository.findById = async () => ({
                id: "viewing-1",
                status: "pending",
                room: { ownerId: "owner-555" },
                user: { id: "renter-999" },
            });
            await node_assert_1.default.rejects(async () => {
                await viewingService.updateStatus("viewing-1", "unauthorized-user", shared_1.ViewingStatus.ACCEPTED);
            }, {
                name: "AppError",
                message: /do not have permission/i,
            });
        });
    });
});
