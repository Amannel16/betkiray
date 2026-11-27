"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initTelegramWorker = initTelegramWorker;
exports.getTelegramWorker = getTelegramWorker;
const bullmq_1 = require("bullmq");
const ioredis_1 = require("ioredis");
const env_js_1 = require("../config/env.js");
const logger_js_1 = require("../config/logger.js");
const telegramService_js_1 = require("../services/telegramService.js");
let telegramWorker = null;
function initTelegramWorker() {
    if (env_js_1.env.NODE_ENV === "test") {
        return null;
    }
    try {
        const workerConnection = new ioredis_1.Redis(env_js_1.env.REDIS_URL, {
            maxRetriesPerRequest: null,
            lazyConnect: true,
            enableOfflineQueue: false,
            retryStrategy: () => null,
        });
        workerConnection.on("error", () => { });
        workerConnection.connect().then(() => {
            telegramWorker = new bullmq_1.Worker("telegram-posts", async (job) => {
                logger_js_1.logger.info({ jobId: job.id, name: job.name, roomId: job.data.roomId }, "Processing Telegram job");
                switch (job.name) {
                    case "POST_ROOM":
                        return telegramService_js_1.telegramService.postRoom(job.data.roomId);
                    case "EDIT_ROOM":
                        return telegramService_js_1.telegramService.editRoomPost(job.data.roomId);
                    case "DELETE_ROOM":
                        return telegramService_js_1.telegramService.deleteRoomPost(job.data.roomId);
                    default:
                        throw new Error(`Unknown Telegram job type: ${job.name}`);
                }
            }, {
                connection: workerConnection,
                concurrency: 5,
            });
            telegramWorker.on("completed", (job) => {
                logger_js_1.logger.info({ jobId: job.id, name: job.name }, "Telegram background job completed successfully.");
            });
            telegramWorker.on("failed", (job, err) => {
                logger_js_1.logger.error({ jobId: job?.id, name: job?.name, error: err.message }, "Telegram background job failed.");
            });
            logger_js_1.logger.info("BullMQ Telegram worker started.");
        }).catch(() => {
            try {
                workerConnection.disconnect(false);
            }
            catch {
                // ignore
            }
            logger_js_1.logger.info("Redis offline: Telegram worker idle (will post via direct fallback).");
        });
    }
    catch {
        logger_js_1.logger.info("Redis offline: Telegram worker idle (will post via direct fallback).");
    }
    return telegramWorker;
}
function getTelegramWorker() {
    return telegramWorker;
}
