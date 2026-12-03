"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const pino_http_1 = require("pino-http");
const node_crypto_1 = require("node:crypto");
const env_js_1 = require("./config/env.js");
const logger_js_1 = require("./config/logger.js");
const index_js_1 = __importDefault(require("./routes/index.js"));
const errorHandler_js_1 = require("./middleware/errorHandler.js");
const AppError_js_1 = require("./errors/AppError.js");
const errorCodes_js_1 = require("./errors/errorCodes.js");
const prisma_js_1 = require("./db/prisma.js");
function createApp() {
    const app = (0, express_1.default)();
    // Trust proxy for reverse proxies (e.g. Nginx, Caddy, Cloudflare)
    app.set("trust proxy", 1);
    // Security Headers
    app.use((0, helmet_1.default)({
        crossOriginResourcePolicy: { policy: "cross-origin" },
    }));
    // CORS Configuration
    const allowedOrigins = env_js_1.env.CORS_ORIGIN.split(",").map((s) => s.trim()).filter(Boolean);
    if (env_js_1.env.SITE_URL && !allowedOrigins.includes(env_js_1.env.SITE_URL)) {
        allowedOrigins.push(env_js_1.env.SITE_URL);
    }
    app.use((0, cors_1.default)({
        origin: (origin, callback) => {
            // Allow mobile apps, curl, server-to-server (no origin), wildcard "*", or allowed domains
            if (!origin ||
                allowedOrigins.includes("*") ||
                allowedOrigins.includes(origin) ||
                env_js_1.env.NODE_ENV !== "production") {
                callback(null, true);
            }
            else {
                callback(new Error(`Origin ${origin} not allowed by CORS`));
            }
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
    }));
    // Request ID & Pino Logging
    app.use((req, _res, next) => {
        req.headers["x-request-id"] = req.headers["x-request-id"] || (0, node_crypto_1.randomUUID)();
        next();
    });
    if (env_js_1.env.NODE_ENV !== "test") {
        app.use((0, pino_http_1.pinoHttp)({
            logger: logger_js_1.logger,
            genReqId: (req) => req.headers["x-request-id"],
        }));
    }
    // Parsers
    app.use(express_1.default.json({ limit: "2mb" }));
    app.use(express_1.default.urlencoded({ extended: true, limit: "2mb" }));
    app.use((0, cookie_parser_1.default)());
    // Root endpoint
    app.get("/", (_req, res) => {
        res.status(200).json({
            status: "ok",
            service: "Betkiray API",
            version: "v1",
            health: "/healthz",
        });
    });
    // Healthcheck endpoint
    app.get("/healthz", async (_req, res) => {
        try {
            // Check database connection & schema readiness
            await prisma_js_1.prisma.$queryRaw`SELECT 1`;
            let schema = "ready";
            let schemaError = undefined;
            try {
                await prisma_js_1.prisma.room.count();
            }
            catch (schemaErr) {
                schema = "missing_or_outdated";
                schemaError = schemaErr?.code || String(schemaErr);
            }
            res.status(schema === "ready" ? 200 : 503).json({
                status: schema === "ready" ? "ok" : "degraded",
                database: "connected",
                schema,
                ...(schemaError ? { schemaError } : {}),
                uptime: process.uptime(),
                timestamp: new Date().toISOString(),
                environment: env_js_1.env.NODE_ENV,
            });
        }
        catch (dbErr) {
            res.status(503).json({
                status: "error",
                database: "disconnected",
                details: String(dbErr),
            });
        }
    });
    // Versioned API routes
    app.use("/api/v1", index_js_1.default);
    // 404 handler
    app.use((_req, _res, next) => {
        next(AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.NOT_FOUND, "The requested route does not exist."));
    });
    // Centralized Error Handler
    app.use(errorHandler_js_1.errorHandler);
    return app;
}
const app = createApp();
app.app = app;
app.createApp = createApp;
app.default = app;
module.exports = app;
