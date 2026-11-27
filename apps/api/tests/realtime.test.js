"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_js_1 = require("../src/config/env.js");
const socket_js_1 = require("../src/realtime/socket.js");
const http_1 = require("http");
(0, node_test_1.describe)("Realtime Socket.IO Gateway", () => {
    (0, node_test_1.beforeEach)(() => {
        // Reset or ensure socket server
    });
    (0, node_test_1.describe)("Realtime Helper Functions", () => {
        (0, node_test_1.it)("should safely handle sendToUser and broadcastEvent when server is initialized", () => {
            const httpServer = (0, http_1.createServer)();
            const io = (0, socket_js_1.initSocketServer)(httpServer);
            node_assert_1.default.ok(io);
            node_assert_1.default.strictEqual((0, socket_js_1.getSocketServer)(), io);
            let emittedToRoom = "";
            let emittedEvent = "";
            let emittedData = null;
            // Mock io.to
            io.to = (room) => {
                emittedToRoom = room;
                return {
                    emit: (event, data) => {
                        emittedEvent = event;
                        emittedData = data;
                    },
                };
            };
            (0, socket_js_1.sendToUser)("user-456", "notification:new", { title: "Hello" });
            node_assert_1.default.strictEqual(emittedToRoom, "user:user-456");
            node_assert_1.default.strictEqual(emittedEvent, "notification:new");
            node_assert_1.default.deepStrictEqual(emittedData, { title: "Hello" });
            let broadcastedEvent = "";
            let broadcastedData = null;
            io.emit = (event, data) => {
                broadcastedEvent = event;
                broadcastedData = data;
            };
            (0, socket_js_1.broadcastEvent)("room:status_changed", { roomId: "room-1" });
            node_assert_1.default.strictEqual(broadcastedEvent, "room:status_changed");
            node_assert_1.default.deepStrictEqual(broadcastedData, { roomId: "room-1" });
        });
    });
    (0, node_test_1.describe)("WebSocket Handshake Authentication", () => {
        (0, node_test_1.it)("should generate valid handshake JWT tokens with correct secrets", () => {
            const token = jsonwebtoken_1.default.sign({ userId: "user-789", email: "realtime@yegnabet.com" }, env_js_1.env.JWT_ACCESS_SECRET, { expiresIn: "15m" });
            const decoded = jsonwebtoken_1.default.verify(token, env_js_1.env.JWT_ACCESS_SECRET);
            node_assert_1.default.strictEqual(decoded.userId, "user-789");
            node_assert_1.default.strictEqual(decoded.email, "realtime@yegnabet.com");
        });
    });
});
