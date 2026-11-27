"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = require("http");
const app_js_1 = require("./app.js");
const env_js_1 = require("./config/env.js");
const logger_js_1 = require("./config/logger.js");
const prisma_js_1 = require("./db/prisma.js");
const socket_js_1 = require("./realtime/socket.js");
const telegramWorker_js_1 = require("./jobs/telegramWorker.js");
const server = (0, http_1.createServer)(app_js_1.app);
const io = (0, socket_js_1.initSocketServer)(server);
(0, telegramWorker_js_1.initTelegramWorker)();
server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
        console.error(`\n❌ Port ${env_js_1.env.PORT} is already in use!`);
        console.error(`   To free port ${env_js_1.env.PORT} on Windows, run this in PowerShell:`);
        console.error(`   Get-NetTCPConnection -LocalPort ${env_js_1.env.PORT} -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }\n`);
    }
    else {
        console.error("❌ Server encountered an error:", err);
    }
    process.exit(1);
});
server.listen(env_js_1.env.PORT, () => {
    console.log(`\n======================================================`);
    console.log(`🚀 YegnaBet API server running on port ${env_js_1.env.PORT} in ${env_js_1.env.NODE_ENV} mode`);
    console.log(`👉 Healthcheck: http://localhost:${env_js_1.env.PORT}/healthz`);
    console.log(`👉 API Base:    http://localhost:${env_js_1.env.PORT}/api/v1`);
    console.log(`======================================================\n`);
    logger_js_1.logger.info(`YegnaBet API server running on port ${env_js_1.env.PORT} in ${env_js_1.env.NODE_ENV} mode`);
    // Check database connectivity
    prisma_js_1.prisma.$connect()
        .then(() => {
        console.log(`✅ PostgreSQL database connected successfully.\n`);
    })
        .catch((err) => {
        console.warn(`⚠️ PostgreSQL is currently stopped or unreachable at localhost:5432!`);
        console.warn(`   Please start PostgreSQL on Windows:`);
        console.warn(`   In PowerShell (as Admin): Start-Service postgresql-x64-18`);
        console.warn(`   Or open Services (services.msc) -> Start 'postgresql-x64-18'\n`);
    });
});
// Graceful shutdown
const shutdown = async (signal) => {
    logger_js_1.logger.info(`${signal} received. Initiating graceful shutdown...`);
    server.close(async () => {
        logger_js_1.logger.info("HTTP server closed.");
        try {
            await prisma_js_1.prisma.$disconnect();
            logger_js_1.logger.info("Database connection closed.");
            process.exit(0);
        }
        catch (err) {
            logger_js_1.logger.error({ err }, "Error during database disconnect");
            process.exit(1);
        }
    });
    // Force exit if hanging
    setTimeout(() => {
        logger_js_1.logger.error("Forced shutdown after timeout.");
        process.exit(1);
    }, 10000);
};
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
