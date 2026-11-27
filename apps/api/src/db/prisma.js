"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const client_1 = require("@prisma/client");
const env_js_1 = require("../config/env.js");
const logger_js_1 = require("../config/logger.js");
exports.prisma = globalThis.__prisma ??
    new client_1.PrismaClient({
        log: env_js_1.env.NODE_ENV === "development"
            ? [
                { emit: "event", level: "query" },
                { emit: "event", level: "error" },
                { emit: "event", level: "info" },
                { emit: "event", level: "warn" },
            ]
            : [{ emit: "event", level: "error" }],
    });
if (env_js_1.env.NODE_ENV === "development") {
    globalThis.__prisma = exports.prisma;
}
// Log queries in debug mode if needed
exports.prisma.$on("error", (e) => {
    logger_js_1.logger.error(e, "Prisma Error");
});
