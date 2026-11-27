"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const roomService_js_1 = require("../src/services/roomService.js");
const roomRepository_js_1 = require("../src/repositories/roomRepository.js");
const shared_1 = require("@yegnabet/shared");
(0, node_test_1.describe)("RoomService", () => {
    let roomService;
    (0, node_test_1.beforeEach)(() => {
        node_test_1.mock.restoreAll();
        roomService = new roomService_js_1.RoomService();
    });
    const mockRoom = {
        id: "room-abc",
        title: "Spacious Room in Bole",
        description: "Close to airport and cafes",
        shortDescription: "Bole room",
        size: 25,
        roomsCount: 1,
        bathrooms: 1,
        price: 6500,
        city: "Addis Ababa",
        area: "Bole",
        facilities: ["wifi", "water", "security"],
        isAvailable: true,
        isFeatured: false,
        ownerId: "owner-111",
        status: shared_1.ApprovalStatus.APPROVED,
        latitude: 9.01,
        longitude: 38.75,
        createdAt: new Date("2026-01-01T00:00:00Z"),
        images: [],
        owner: {
            name: "Chala Owner",
            phone: "+251911998877",
            email: "chala@example.com",
        },
    };
    (0, node_test_1.describe)("getRoomById (PII privacy)", () => {
        (0, node_test_1.it)("should HIDE owner phone & email for unauthenticated visitors", async () => {
            node_test_1.mock.method(roomRepository_js_1.roomRepository, "findById", async () => mockRoom);
            const result = await roomService.getRoomById("room-abc", undefined);
            node_assert_1.default.strictEqual(result.id, "room-abc");
            node_assert_1.default.strictEqual(result.ownerPhone, null);
            node_assert_1.default.strictEqual(result.ownerEmail, null);
        });
        (0, node_test_1.it)("should HIDE owner phone & email for pending/unapproved users", async () => {
            node_test_1.mock.method(roomRepository_js_1.roomRepository, "findById", async () => mockRoom);
            const pendingUser = {
                id: "renter-999",
                status: shared_1.ApprovalStatus.PENDING,
                roles: [shared_1.AppRole.RENTER],
            };
            const result = await roomService.getRoomById("room-abc", pendingUser);
            node_assert_1.default.strictEqual(result.ownerPhone, null);
            node_assert_1.default.strictEqual(result.ownerEmail, null);
        });
        (0, node_test_1.it)("should REVEAL owner phone & email to approved users", async () => {
            node_test_1.mock.method(roomRepository_js_1.roomRepository, "findById", async () => mockRoom);
            const approvedUser = {
                id: "renter-222",
                status: shared_1.ApprovalStatus.APPROVED,
                roles: [shared_1.AppRole.RENTER],
            };
            const result = await roomService.getRoomById("room-abc", approvedUser);
            node_assert_1.default.strictEqual(result.ownerPhone, "+251911998877");
            node_assert_1.default.strictEqual(result.ownerEmail, "chala@example.com");
        });
        (0, node_test_1.it)("should REVEAL owner phone & email to the room owner themselves", async () => {
            node_test_1.mock.method(roomRepository_js_1.roomRepository, "findById", async () => mockRoom);
            const ownerUser = {
                id: "owner-111",
                status: shared_1.ApprovalStatus.PENDING, // Even if pending, owner can see own listing info
                roles: [shared_1.AppRole.OWNER],
            };
            const result = await roomService.getRoomById("room-abc", ownerUser);
            node_assert_1.default.strictEqual(result.ownerPhone, "+251911998877");
        });
    });
    (0, node_test_1.describe)("updateRoom (Ownership check)", () => {
        (0, node_test_1.it)("should forbid non-owner user from editing listing", async () => {
            node_test_1.mock.method(roomRepository_js_1.roomRepository, "findById", async () => mockRoom);
            await node_assert_1.default.rejects(async () => {
                await roomService.updateRoom("room-abc", "different-user-id", { title: "Hacked!" }, false);
            }, {
                name: "AppError",
                message: /only modify your own/i,
            });
        });
        (0, node_test_1.it)("should allow owner to update their own listing", async () => {
            node_test_1.mock.method(roomRepository_js_1.roomRepository, "findById", async () => mockRoom);
            node_test_1.mock.method(roomRepository_js_1.roomRepository, "update", async (_id, data) => ({
                ...mockRoom,
                ...data,
            }));
            const result = await roomService.updateRoom("room-abc", "owner-111", { title: "Updated Bole Room" }, false);
            node_assert_1.default.strictEqual(result.title, "Updated Bole Room");
        });
    });
    (0, node_test_1.describe)("getApprovedRooms", () => {
        (0, node_test_1.it)("should return cursor-paginated rooms with fallback default image", async () => {
            node_test_1.mock.method(roomRepository_js_1.roomRepository, "findApprovedRooms", async () => ({
                items: [mockRoom],
                nextCursor: "cursor-next-page",
            }));
            const result = await roomService.getApprovedRooms({ limit: 10 });
            node_assert_1.default.strictEqual(result.items.length, 1);
            node_assert_1.default.strictEqual(result.nextCursor, "cursor-next-page");
            node_assert_1.default.strictEqual(result.hasMore, true);
            // Default image fallback
            node_assert_1.default.ok(result.items[0].images[0].url.includes("unsplash.com"));
        });
    });
});
