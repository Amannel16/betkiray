"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSocketServer = initSocketServer;
exports.getSocketServer = getSocketServer;
exports.sendToUser = sendToUser;
exports.broadcastEvent = broadcastEvent;
const socket_io_1 = require("socket.io");
const redis_adapter_1 = require("@socket.io/redis-adapter");
const ioredis_1 = require("ioredis");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_js_1 = require("../config/env.js");
const logger_js_1 = require("../config/logger.js");
const prisma_js_1 = require("../db/prisma.js");
let io = null;
function initSocketServer(httpServer) {
    const allowedOrigins = env_js_1.env.CORS_ORIGIN.split(",").map((s) => s.trim());
    io = new socket_io_1.Server(httpServer, {
        cors: {
            origin: (origin, callback) => {
                if (!origin || allowedOrigins.includes(origin) || env_js_1.env.NODE_ENV !== "production") {
                    callback(null, true);
                }
                else {
                    callback(new Error(`Origin ${origin} not allowed by CORS`));
                }
            },
            credentials: true,
        },
        pingTimeout: 30000,
        pingInterval: 10000,
    });
    // Setup Redis adapter if Redis is available and not in test mode
    if (env_js_1.env.NODE_ENV !== "test") {
        try {
            const pubClient = new ioredis_1.Redis(env_js_1.env.REDIS_URL, {
                lazyConnect: true,
                maxRetriesPerRequest: 1,
                enableOfflineQueue: false,
                retryStrategy: () => null,
            });
            const subClient = new ioredis_1.Redis(env_js_1.env.REDIS_URL, {
                lazyConnect: true,
                maxRetriesPerRequest: 1,
                enableOfflineQueue: false,
                retryStrategy: () => null,
            });
            pubClient.on("error", () => { });
            subClient.on("error", () => { });
            Promise.all([pubClient.connect(), subClient.connect()])
                .then(() => {
                if (io) {
                    io.adapter((0, redis_adapter_1.createAdapter)(pubClient, subClient));
                    logger_js_1.logger.info("Socket.IO Redis adapter connected successfully.");
                }
            })
                .catch(() => {
                try {
                    pubClient.disconnect(false);
                    subClient.disconnect(false);
                }
                catch {
                    // ignore
                }
                logger_js_1.logger.info("Redis offline: Realtime Socket.IO running with in-memory adapter.");
            });
        }
        catch {
            logger_js_1.logger.info("Redis offline: Realtime Socket.IO running with in-memory adapter.");
        }
    }
    // Authentication Middleware for WebSocket handshake
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token ||
                socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, "");
            if (!token) {
                return next(new Error("Authentication error: Token required."));
            }
            const decoded = jsonwebtoken_1.default.verify(token, env_js_1.env.JWT_ACCESS_SECRET);
            if (!decoded?.userId) {
                return next(new Error("Authentication error: Invalid token payload."));
            }
            // Verify user exists and is not deleted
            const user = await prisma_js_1.prisma.user.findUnique({
                where: { id: decoded.userId },
                select: { id: true, email: true, deletedAt: true },
            });
            if (!user || user.deletedAt) {
                return next(new Error("Authentication error: User not found or inactive."));
            }
            socket.userId = user.id;
            socket.email = user.email;
            next();
        }
        catch (error) {
            logger_js_1.logger.debug({ error }, "Socket handshake authentication rejected.");
            next(new Error("Authentication error: Invalid or expired token."));
        }
    });
    io.on("connection", (socket) => {
        const userId = socket.userId;
        if (!userId)
            return;
        const userRoom = `user:${userId}`;
        socket.join(userRoom);
        logger_js_1.logger.debug({ userId, socketId: socket.id }, "User connected to realtime socket and joined room.");
        socket.on("disconnect", (reason) => {
            logger_js_1.logger.debug({ userId, socketId: socket.id, reason }, "User disconnected from realtime socket.");
        });
    });
    return io;
}
function getSocketServer() {
    return io;
}
/**
 * Send an event to a specific user across all their connected devices/tabs
 */
function sendToUser(userId, event, payload) {
    if (!io)
        return;
    io.to(`user:${userId}`).emit(event, payload);
}
/**
 * Broadcast an event to all connected users
 */
function broadcastEvent(event, payload) {
    if (!io)
        return;
    io.emit(event, payload);
}
