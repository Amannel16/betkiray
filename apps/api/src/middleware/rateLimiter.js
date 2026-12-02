"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiRateLimiter = exports.authRateLimiter = exports.createRateLimiter = void 0;
const express_rate_limit_1 = __importStar(require("express-rate-limit"));
const rate_limit_redis_1 = __importDefault(require("rate-limit-redis"));
const ioredis_1 = require("ioredis");
const env_js_1 = require("../config/env.js");
const logger_js_1 = require("../config/logger.js");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
let redisClient = null;
let isRedisReady = false;
const shouldConnectRedis = env_js_1.env.NODE_ENV !== "test" &&
    !(process.env.VERCEL && (!env_js_1.env.REDIS_URL || env_js_1.env.REDIS_URL.includes("localhost") || env_js_1.env.REDIS_URL.includes("127.0.0.1")));
if (shouldConnectRedis) {
    try {
        redisClient = new ioredis_1.Redis(env_js_1.env.REDIS_URL, {
            maxRetriesPerRequest: 1,
            lazyConnect: true,
            enableOfflineQueue: false,
            retryStrategy: () => null,
        });
        redisClient.on("ready", () => {
            isRedisReady = true;
            logger_js_1.logger.info("Redis connected and ready for rate limiting.");
        });
        redisClient.on("error", () => {
            isRedisReady = false;
        });
        redisClient.on("close", () => {
            isRedisReady = false;
        });
        redisClient.connect().catch(() => {
            isRedisReady = false;
            try {
                redisClient?.disconnect(false);
            }
            catch {
                // ignore
            }
            logger_js_1.logger.info("Redis offline: Rate limiter active with in-memory store.");
        });
    }
    catch {
        isRedisReady = false;
        logger_js_1.logger.warn("Redis initialization failed. Using in-memory rate limiting.");
    }
}
/**
 * Resilient rate limit store that seamlessly uses Redis when available
 * and automatically falls back to in-memory rate limiting when Redis is offline.
 */
class HybridRateLimitStore {
    memoryStore;
    redisStore = null;
    options;
    constructor() {
        this.memoryStore = new express_rate_limit_1.MemoryStore();
    }
    init(options) {
        this.options = options;
        this.memoryStore.init(options);
        if (this.redisStore) {
            this.redisStore.init(options);
        }
    }
    getActiveStore() {
        if (isRedisReady && redisClient) {
            if (!this.redisStore) {
                try {
                    this.redisStore = new rate_limit_redis_1.default({
                        sendCommand: async (...args) => {
                            return redisClient.call(...args);
                        },
                    });
                    if (this.options) {
                        this.redisStore.init(this.options);
                    }
                }
                catch {
                    this.redisStore = null;
                    return this.memoryStore;
                }
            }
            return this.redisStore;
        }
        return this.memoryStore;
    }
    async get(key) {
        try {
            const store = this.getActiveStore();
            if (store.get) {
                return await store.get(key);
            }
            return await this.memoryStore.get(key);
        }
        catch {
            return await this.memoryStore.get(key);
        }
    }
    async increment(key) {
        try {
            return await this.getActiveStore().increment(key);
        }
        catch {
            return await this.memoryStore.increment(key);
        }
    }
    async decrement(key) {
        try {
            await this.getActiveStore().decrement(key);
        }
        catch {
            await this.memoryStore.decrement(key);
        }
    }
    async resetKey(key) {
        try {
            await this.getActiveStore().resetKey(key);
        }
        catch {
            await this.memoryStore.resetKey(key);
        }
    }
    async resetAll() {
        try {
            const store = this.getActiveStore();
            if (store.resetAll) {
                await store.resetAll();
            }
        }
        catch {
            // ignore
        }
        await this.memoryStore.resetAll();
    }
}
const createRateLimiter = (options) => {
    return (0, express_rate_limit_1.default)({
        windowMs: options.windowMs,
        max: options.max,
        standardHeaders: true,
        legacyHeaders: false,
        store: new HybridRateLimitStore(),
        handler: (_req, _res, next) => {
            next(AppError_js_1.AppError.tooManyRequests(errorCodes_js_1.ErrorCodes.RATE_LIMIT_EXCEEDED, options.message || "Too many requests. Please slow down and try again later."));
        },
    });
};
exports.createRateLimiter = createRateLimiter;
// Strict rate limit for auth endpoints (15 attempts per 15 minutes)
exports.authRateLimiter = (0, exports.createRateLimiter)({
    windowMs: 15 * 60 * 1000,
    max: 15,
    message: "Too many authentication attempts. Please try again after 15 minutes.",
});
// Standard API rate limit (120 requests per minute)
exports.apiRateLimiter = (0, exports.createRateLimiter)({
    windowMs: 60 * 1000,
    max: 120,
});
