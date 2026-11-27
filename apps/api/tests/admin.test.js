"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const adminService_js_1 = require("../src/services/adminService.js");
const prisma_js_1 = require("../src/db/prisma.js");
const userRepository_js_1 = require("../src/repositories/userRepository.js");
const roomRepository_js_1 = require("../src/repositories/roomRepository.js");
const shared_1 = require("@yegnabet/shared");
(0, node_test_1.describe)("AdminService", () => {
    let adminService;
    (0, node_test_1.beforeEach)(() => {
        adminService = new adminService_js_1.AdminService();
    });
    (0, node_test_1.describe)("getStats", () => {
        (0, node_test_1.it)("should calculate user, room, and referral metrics accurately", async () => {
            prisma_js_1.prisma.user = {
                findMany: async () => [
                    { status: shared_1.ApprovalStatus.PENDING },
                    { status: shared_1.ApprovalStatus.APPROVED },
                    { status: shared_1.ApprovalStatus.APPROVED },
                    { status: shared_1.ApprovalStatus.REJECTED },
                ],
            };
            prisma_js_1.prisma.room = {
                findMany: async () => [
                    { status: shared_1.ApprovalStatus.APPROVED, isAvailable: true },
                    { status: shared_1.ApprovalStatus.APPROVED, isAvailable: false },
                    { status: shared_1.ApprovalStatus.PENDING, isAvailable: true },
                ],
            };
            let refCountCall = 0;
            prisma_js_1.prisma.referral = {
                count: async () => {
                    refCountCall++;
                    return refCountCall === 1 ? 15 : 5;
                },
            };
            prisma_js_1.prisma.rewardCredit = {
                count: async () => 8,
            };
            const stats = await adminService.getStats();
            node_assert_1.default.strictEqual(stats.userStats.total, 4);
            node_assert_1.default.strictEqual(stats.userStats.pending, 1);
            node_assert_1.default.strictEqual(stats.userStats.approved, 2);
            node_assert_1.default.strictEqual(stats.userStats.rejected, 1);
            node_assert_1.default.strictEqual(stats.roomStats.total, 3);
            node_assert_1.default.strictEqual(stats.roomStats.approved, 2);
            node_assert_1.default.strictEqual(stats.roomStats.available, 1);
            node_assert_1.default.strictEqual(stats.referralStats.total, 15);
            node_assert_1.default.strictEqual(stats.referralStats.converted, 5);
            node_assert_1.default.strictEqual(stats.referralStats.rewardsIssued, 8);
        });
    });
    (0, node_test_1.describe)("setUserStatus (Approval & Referral Conversion Trigger)", () => {
        (0, node_test_1.it)("should approve user, trigger referral conversion, issue reward credits and notifications", async () => {
            userRepository_js_1.userRepository.findById = (async () => ({
                id: "referee-user-id",
                status: shared_1.ApprovalStatus.PENDING,
            }));
            let userUpdatedStatus = "";
            let auditLogCreatedAction = "";
            let referralUpdatedStatus = "";
            let rewardCreditsCreatedCount = 0;
            const mockTx = {
                user: {
                    update: async (args) => {
                        userUpdatedStatus = args.data.status;
                        return {
                            id: "referee-user-id",
                            status: args.data.status,
                            roles: [{ role: "renter" }],
                        };
                    },
                },
                auditLog: {
                    create: async (args) => {
                        auditLogCreatedAction = args.data.action;
                        return {};
                    },
                },
                notification: {
                    create: async () => ({}),
                    createMany: async () => ({ count: 2 }),
                },
                referral: {
                    findFirst: async () => ({
                        id: "ref-101",
                        referrerId: "referrer-999",
                        referredId: "referee-user-id",
                        status: "pending",
                    }),
                    update: async (args) => {
                        referralUpdatedStatus = args.data.status;
                        return {};
                    },
                },
                rewardCredit: {
                    createMany: async (args) => {
                        rewardCreditsCreatedCount = args.data.length;
                        return { count: 2 };
                    },
                },
            };
            prisma_js_1.prisma.$transaction = async (cb) => cb(mockTx);
            const updated = await adminService.setUserStatus("admin-id-1", "referee-user-id", shared_1.ApprovalStatus.APPROVED, undefined, { ipAddress: "127.0.0.1", userAgent: "test-agent" });
            node_assert_1.default.strictEqual(updated.status, shared_1.ApprovalStatus.APPROVED);
            node_assert_1.default.strictEqual(userUpdatedStatus, shared_1.ApprovalStatus.APPROVED);
            node_assert_1.default.strictEqual(auditLogCreatedAction, "USER_STATUS_APPROVED");
            node_assert_1.default.strictEqual(referralUpdatedStatus, "converted");
            node_assert_1.default.strictEqual(rewardCreditsCreatedCount, 2);
        });
    });
    (0, node_test_1.describe)("setRoomStatus", () => {
        (0, node_test_1.it)("should approve room, write audit log, and notify owner", async () => {
            roomRepository_js_1.roomRepository.findById = (async () => ({
                id: "room-555",
                ownerId: "owner-777",
                title: "Sunny Studio",
                status: shared_1.ApprovalStatus.PENDING,
            }));
            let updatedRoomStatus = "";
            let auditAction = "";
            const mockTx = {
                room: {
                    update: async (args) => {
                        updatedRoomStatus = args.data.status;
                        return {
                            id: "room-555",
                            status: args.data.status,
                        };
                    },
                },
                auditLog: {
                    create: async (args) => {
                        auditAction = args.data.action;
                        return {};
                    },
                },
                notification: {
                    create: async () => ({}),
                },
            };
            prisma_js_1.prisma.$transaction = async (cb) => cb(mockTx);
            const res = await adminService.setRoomStatus("admin-id-1", "room-555", shared_1.ApprovalStatus.APPROVED);
            node_assert_1.default.strictEqual(res.status, shared_1.ApprovalStatus.APPROVED);
            node_assert_1.default.strictEqual(updatedRoomStatus, shared_1.ApprovalStatus.APPROVED);
            node_assert_1.default.strictEqual(auditAction, "ROOM_STATUS_APPROVED");
        });
    });
});
