"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const telegramService_js_1 = require("../src/services/telegramService.js");
const prisma_js_1 = require("../src/db/prisma.js");
const telegramPostRepository_js_1 = require("../src/repositories/telegramPostRepository.js");
const shared_1 = require("@yegnabet/shared");
(0, node_test_1.describe)("Telegram Integration Service", () => {
    let telegramService;
    (0, node_test_1.beforeEach)(() => {
        telegramService = new telegramService_js_1.TelegramService();
    });
    (0, node_test_1.describe)("HTML Escaping", () => {
        (0, node_test_1.it)("should escape special HTML entities (&, <, >, \")", () => {
            const raw = 'Cozy "Room" & Studio <Bole>';
            const escaped = (0, telegramService_js_1.escapeHtml)(raw);
            node_assert_1.default.strictEqual(escaped, "Cozy &quot;Room&quot; &amp; Studio &lt;Bole&gt;");
        });
    });
    (0, node_test_1.describe)("Caption Formatting", () => {
        (0, node_test_1.it)("should format room attributes into standardized Telegram HTML caption", () => {
            const mockRoom = {
                title: "Modern 1BR in Bole <Airport View>",
                city: "Addis Ababa",
                area: "Bole",
                price: 12500,
                size: 35,
                roomsCount: 1,
                bathrooms: 1,
                shortDescription: "Walking distance to Edna Mall & cafes",
                facilities: ["wifi", "hot water", "generator backup"],
            };
            const mockOwner = {
                name: "Yohannes & Aster",
                phone: "+251911223344",
            };
            const caption = telegramService.formatCaption(mockRoom, mockOwner);
            node_assert_1.default.ok(caption.includes("🏠 <b>Modern 1BR in Bole &lt;Airport View&gt;</b>"));
            node_assert_1.default.ok(caption.includes("📍 Bole, Addis Ababa"));
            node_assert_1.default.ok(caption.includes("12,500 Birr</b>/month"));
            node_assert_1.default.ok(caption.includes("35 sqm • 🛏 1 rooms • 🛁 1 baths"));
            node_assert_1.default.ok(caption.includes("Walking distance to Edna Mall &amp; cafes"));
            node_assert_1.default.ok(caption.includes("👤 <b>Yohannes &amp; Aster</b> • 📞 +251911223344"));
            node_assert_1.default.ok(caption.includes("#wifi"));
            node_assert_1.default.ok(caption.includes("#hotwater"));
            node_assert_1.default.ok(caption.includes("#generatorbackup"));
        });
    });
    (0, node_test_1.describe)("Inline Keyboard", () => {
        (0, node_test_1.it)("should generate details and contact buttons", () => {
            const keyboard = telegramService.createInlineKeyboard("room-123", {
                name: "Abebe",
                phone: "+251911000000",
            });
            node_assert_1.default.strictEqual(keyboard.inline_keyboard.length, 2);
            node_assert_1.default.strictEqual(keyboard.inline_keyboard[0][0].text, "🔎 View Room Details");
            node_assert_1.default.ok(keyboard.inline_keyboard[0][0].url.includes("/rooms/room-123"));
            node_assert_1.default.strictEqual(keyboard.inline_keyboard[1][0].text, "📞 Contact Abebe");
            node_assert_1.default.ok(keyboard.inline_keyboard[1][0].url.includes("/rooms/room-123#contact"));
        });
    });
    (0, node_test_1.describe)("postRoom Dispatch Logic", () => {
        (0, node_test_1.it)("should skip posting when room is not approved", async () => {
            prisma_js_1.prisma.room = {
                findUnique: async () => ({
                    id: "room-pending",
                    status: shared_1.ApprovalStatus.PENDING,
                    deletedAt: null,
                }),
            };
            const result = await telegramService.postRoom("room-pending");
            node_assert_1.default.strictEqual(result.success, false);
            node_assert_1.default.deepStrictEqual(result.messageIds, []);
        });
        (0, node_test_1.it)("should broadcast room with sendPhoto when 1 image is provided", async () => {
            prisma_js_1.prisma.room = {
                findUnique: async () => ({
                    id: "room-single-img",
                    title: "Cozy Room",
                    city: "Addis Ababa",
                    area: "Kazanchis",
                    price: 8000,
                    size: 20,
                    roomsCount: 1,
                    bathrooms: 1,
                    status: shared_1.ApprovalStatus.APPROVED,
                    deletedAt: null,
                    owner: { id: "owner-1", name: "Owner Name", phone: "+251911223344" },
                    images: [{ url: "https://example.com/room1.jpg", displayOrder: 0 }],
                }),
            };
            let createdPost = false;
            telegramPostRepository_js_1.telegramPostRepository.findByRoomId = async () => null;
            telegramPostRepository_js_1.telegramPostRepository.create = async () => {
                createdPost = true;
                return { id: "post-1", attempts: 0 };
            };
            let successMessageIds = [];
            telegramPostRepository_js_1.telegramPostRepository.updateSuccess = async (_id, ids) => {
                successMessageIds = ids;
                return {};
            };
            // Mock isConfigured to true and mock callApi
            telegramService.isConfigured = () => true;
            let apiMethodCalled = "";
            let apiBodySent = null;
            telegramService.callApi = async (method, body) => {
                apiMethodCalled = method;
                apiBodySent = body;
                return { message_id: 1001 };
            };
            const result = await telegramService.postRoom("room-single-img");
            node_assert_1.default.strictEqual(result.success, true);
            node_assert_1.default.deepStrictEqual(result.messageIds, [1001]);
            node_assert_1.default.strictEqual(apiMethodCalled, "sendPhoto");
            node_assert_1.default.strictEqual(apiBodySent.photo, "https://example.com/room1.jpg");
            node_assert_1.default.ok(apiBodySent.caption.includes("Cozy Room"));
            node_assert_1.default.strictEqual(createdPost, true);
            node_assert_1.default.deepStrictEqual(successMessageIds, [1001]);
        });
        (0, node_test_1.it)("should broadcast room with sendMediaGroup when multiple images are provided", async () => {
            prisma_js_1.prisma.room = {
                findUnique: async () => ({
                    id: "room-multi-img",
                    title: "Luxury Apartment",
                    city: "Addis Ababa",
                    area: "Bole",
                    price: 25000,
                    size: 80,
                    roomsCount: 2,
                    bathrooms: 2,
                    status: shared_1.ApprovalStatus.APPROVED,
                    deletedAt: null,
                    owner: { id: "owner-1", name: "Almaz", phone: "+251911999888" },
                    images: [
                        { url: "https://example.com/img1.jpg", displayOrder: 0 },
                        { url: "https://example.com/img2.jpg", displayOrder: 1 },
                    ],
                }),
            };
            telegramPostRepository_js_1.telegramPostRepository.findByRoomId = async () => ({ id: "post-2", attempts: 0 });
            telegramPostRepository_js_1.telegramPostRepository.updateSuccess = async () => ({});
            telegramService.isConfigured = () => true;
            const calledMethods = [];
            telegramService.callApi = async (method, body) => {
                calledMethods.push(method);
                if (method === "sendMediaGroup") {
                    return [{ message_id: 2001 }, { message_id: 2002 }];
                }
                if (method === "sendMessage") {
                    return { message_id: 2003 };
                }
                return {};
            };
            const result = await telegramService.postRoom("room-multi-img");
            node_assert_1.default.strictEqual(result.success, true);
            node_assert_1.default.deepStrictEqual(result.messageIds, [2001, 2002, 2003]);
            node_assert_1.default.deepStrictEqual(calledMethods, ["sendMediaGroup", "sendMessage"]);
        });
        (0, node_test_1.it)("should record failure and throw error when Telegram API fails", async () => {
            prisma_js_1.prisma.room = {
                findUnique: async () => ({
                    id: "room-fail",
                    title: "Test Room",
                    city: "Addis Ababa",
                    area: "Bole",
                    price: 5000,
                    size: 15,
                    roomsCount: 1,
                    bathrooms: 1,
                    status: shared_1.ApprovalStatus.APPROVED,
                    deletedAt: null,
                    owner: null,
                    images: [],
                }),
            };
            telegramPostRepository_js_1.telegramPostRepository.findByRoomId = async () => ({ id: "post-fail", attempts: 1 });
            let failureRecorded = false;
            telegramPostRepository_js_1.telegramPostRepository.updateFailure = async () => {
                failureRecorded = true;
            };
            telegramService.isConfigured = () => true;
            telegramService.callApi = async () => {
                throw new Error("Telegram API Network Error: Chat not found");
            };
            await node_assert_1.default.rejects(async () => {
                await telegramService.postRoom("room-fail");
            }, {
                message: /Telegram API Network Error/i,
            });
            node_assert_1.default.strictEqual(failureRecorded, true);
        });
    });
    (0, node_test_1.describe)("deleteRoomPost", () => {
        (0, node_test_1.it)("should call deleteMessage for each message ID stored", async () => {
            telegramPostRepository_js_1.telegramPostRepository.findByRoomId = async () => ({
                id: "post-to-delete",
                channelId: "@hibret_tech",
                messageIds: [3001, 3002],
            });
            telegramService.isConfigured = () => true;
            const deletedMessageIds = [];
            telegramService.callApi = async (method, body) => {
                if (method === "deleteMessage") {
                    deletedMessageIds.push(body.message_id);
                }
                return true;
            };
            const result = await telegramService.deleteRoomPost("room-del");
            node_assert_1.default.strictEqual(result, true);
            node_assert_1.default.deepStrictEqual(deletedMessageIds, [3001, 3002]);
        });
    });
});
