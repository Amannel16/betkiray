"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const boostService_js_1 = require("../src/services/boostService.js");
const boostRepository_js_1 = require("../src/repositories/boostRepository.js");
const roomRepository_js_1 = require("../src/repositories/roomRepository.js");
const userRepository_js_1 = require("../src/repositories/userRepository.js");
const prisma_js_1 = require("../src/db/prisma.js");
const shared_1 = require("@yegnabet/shared");
(0, node_test_1.describe)("BoostService", () => {
    let boostService;
    (0, node_test_1.beforeEach)(() => {
        boostService = new boostService_js_1.BoostService();
    });
    (0, node_test_1.describe)("applyRewardCredit", () => {
        (0, node_test_1.it)("should extend boost on approved room and consume credit", async () => {
            roomRepository_js_1.roomRepository.findById = async () => ({
                id: "room-boost-1",
                ownerId: "owner-100",
                title: "Piazza Studio",
                status: shared_1.ApprovalStatus.APPROVED,
                isFeatured: false,
                boostExpiresAt: null,
            });
            let creditConsumedId = "";
            let roomUpdatedData = null;
            let notificationCreated = false;
            const mockTx = {
                rewardCredit: {
                    findFirst: async () => ({
                        id: "credit-777",
                        userId: "owner-100",
                        amount: 7,
                        consumed: false,
                    }),
                    update: async (args) => {
                        creditConsumedId = args.where.id;
                    },
                },
                room: {
                    update: async (args) => {
                        roomUpdatedData = args.data;
                        return {
                            id: "room-boost-1",
                            ...args.data,
                        };
                    },
                },
                notification: {
                    create: async () => {
                        notificationCreated = true;
                    },
                },
            };
            prisma_js_1.prisma.$transaction = async (cb) => cb(mockTx);
            const result = await boostService.applyRewardCredit("owner-100", "room-boost-1");
            node_assert_1.default.strictEqual(result.success, true);
            node_assert_1.default.strictEqual(result.isFeatured, true);
            node_assert_1.default.strictEqual(result.daysApplied, 7);
            node_assert_1.default.strictEqual(creditConsumedId, "credit-777");
            node_assert_1.default.strictEqual(roomUpdatedData.isFeatured, true);
            node_assert_1.default.ok(roomUpdatedData.boostExpiresAt > new Date());
            node_assert_1.default.strictEqual(notificationCreated, true);
        });
        (0, node_test_1.it)("should forbid boosting unapproved room", async () => {
            roomRepository_js_1.roomRepository.findById = async () => ({
                id: "room-pending",
                ownerId: "owner-100",
                status: shared_1.ApprovalStatus.PENDING,
            });
            await node_assert_1.default.rejects(async () => {
                await boostService.applyRewardCredit("owner-100", "room-pending");
            }, {
                name: "AppError",
                message: /only approved listings can be boosted/i,
            });
        });
        (0, node_test_1.it)("should forbid non-owner from applying boost", async () => {
            roomRepository_js_1.roomRepository.findById = async () => ({
                id: "room-1",
                ownerId: "real-owner",
                status: shared_1.ApprovalStatus.APPROVED,
            });
            await node_assert_1.default.rejects(async () => {
                await boostService.applyRewardCredit("different-user", "room-1");
            }, {
                name: "AppError",
                message: /only boost your own/i,
            });
        });
    });
    (0, node_test_1.describe)("getUserRewards & getUserReferrals", () => {
        (0, node_test_1.it)("should aggregate rewards balance and referral conversion stats", async () => {
            boostRepository_js_1.boostRepository.getUserRewards = async () => [
                { id: "c-1", amount: 7, consumed: false, rewardType: "boost_credit_days", reason: "Ref", createdAt: new Date() },
                { id: "c-2", amount: 7, consumed: true, rewardType: "boost_credit_days", reason: "Ref", createdAt: new Date() },
            ];
            const rewards = await boostService.getUserRewards("user-1");
            node_assert_1.default.strictEqual(rewards.activeBalanceDays, 7);
            node_assert_1.default.strictEqual(rewards.credits.length, 2);
            userRepository_js_1.userRepository.findById = async () => ({
                id: "user-1",
                referralCode: "YB1234",
            });
            boostRepository_js_1.boostRepository.getUserReferrals = async () => [
                { id: "r-1", status: "converted", convertedAt: new Date(), createdAt: new Date(), referred: { name: "Friend A" } },
                { id: "r-2", status: "pending", convertedAt: null, createdAt: new Date(), referred: { name: "Friend B" } },
            ];
            const referrals = await boostService.getUserReferrals("user-1");
            node_assert_1.default.strictEqual(referrals.referralCode, "YB1234");
            node_assert_1.default.strictEqual(referrals.stats.total, 2);
            node_assert_1.default.strictEqual(referrals.stats.converted, 1);
            node_assert_1.default.strictEqual(referrals.stats.pending, 1);
            node_assert_1.default.strictEqual(referrals.stats.totalRewardDaysEarned, 7);
        });
    });
});
