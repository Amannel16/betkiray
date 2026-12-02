"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enqueueTelegramJob = enqueueTelegramJob;
exports.getTelegramQueue = getTelegramQueue;
const bullmq_1 = require("bullmq");
const ioredis_1 = require("ioredis");
const env_js_1 = require("../config/env.js");
const logger_js_1 = require("../config/logger.js");
const telegramService_js_1 = require("../services/telegramService.js");
let telegramQueue = null;
let redisConnection = null;
const shouldConnectRedis = env_js_1.env.NODE_ENV !== "test" &&
    !(process.env.VERCEL && (!env_js_1.env.REDIS_URL || env_js_1.env.REDIS_URL.includes("localhost") || env_js_1.env.REDIS_URL.includes("127.0.0.1")));
if (shouldConnectRedis) {
    try {
        redisConnection = new ioredis_1.Redis(env_js_1.env.REDIS_URL, {
            maxRetriesPerRequest: null,
            lazyConnect: true,
            enableOfflineQueue: false,
            retryStrategy: () => null,
        });
        redisConnection.on("error", () => { });
        redisConnection.connect().then(() => {
            if (redisConnection) {
                telegramQueue = new bullmq_1.Queue("telegram-posts", {
                    connection: redisConnection,
                    defaultJobOptions: {
                        attempts: 3,
                        backoff: {
                            type: "exponential",
                            delay: 3000,
                        },
                        removeOnComplete: 100,
                        removeOnFail: 500,
                    },
                });
                logger_js_1.logger.info("BullMQ Telegram queue initialized.");
            }
        }).catch(() => {
            try {
                redisConnection?.disconnect(false);
            }
            catch {
                // ignore
            }
            logger_js_1.logger.info("Redis offline: Telegram queue running in direct async execution mode.");
        });
    }
    catch {
        logger_js_1.logger.info("Redis offline: Telegram queue running in direct async execution mode.");
    }
}
/**
 * Enqueue a Telegram job with automatic fallback to direct async execution
 * if Redis / BullMQ is not connected or in local development.
 */
async function enqueueTelegramJob(type, payload) {
    if (telegramQueue) {
        try {
            await telegramQueue.add(type, payload);
            logger_js_1.logger.info({ type, roomId: payload.roomId }, "Enqueued Telegram job in BullMQ.");
            return;
        }
        catch (queueErr) {
            logger_js_1.logger.warn({ queueErr, type, roomId: payload.roomId }, "Failed to enqueue to BullMQ. Falling back to direct execution.");
        }
    }
    // Direct asynchronous fallback execution
    setImmediate(async () => {
        try {
            if (type === "POST_ROOM") {
                await telegramService_js_1.telegramService.postRoom(payload.roomId);
            }
            else if (type === "EDIT_ROOM") {
                await telegramService_js_1.telegramService.editRoomPost(payload.roomId);
            }
            else if (type === "DELETE_ROOM") {
                await telegramService_js_1.telegramService.deleteRoomPost(payload.roomId);
            }
        }
        catch (directErr) {
            logger_js_1.logger.error({ directErr, type, roomId: payload.roomId }, "Direct Telegram job execution failed.");
        }
    });
}
function getTelegramQueue() {
    return telegramQueue;
}
