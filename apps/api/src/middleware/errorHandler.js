"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
const logger_js_1 = require("../config/logger.js");
const client_1 = require("@prisma/client");
const errorHandler = (err, req, res, _next) => {
    const requestId = req.headers["x-request-id"] || "unknown";
    if (err instanceof AppError_js_1.AppError) {
        if (err.statusCode >= 500) {
            logger_js_1.logger.error({ err, requestId }, `[AppError ${err.statusCode}] ${err.message}`);
        }
        return res.status(err.statusCode).json({
            success: false,
            code: err.code,
            message: err.message,
            details: err.details,
        });
    }
    // Prisma Unique Constraint Violation
    if (err instanceof client_1.Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2002") {
            const target = err.meta?.target?.join(", ") || "field";
            return res.status(409).json({
                success: false,
                code: errorCodes_js_1.ErrorCodes.VALIDATION_ERROR,
                message: `A record with this ${target} already exists.`,
            });
        }
        if (err.code === "P2025") {
            return res.status(404).json({
                success: false,
                code: errorCodes_js_1.ErrorCodes.NOT_FOUND,
                message: "Requested record was not found.",
            });
        }
        if (err.code === "P2021" || err.code === "P2022") {
            logger_js_1.logger.error({ err, requestId, prismaCode: err.code }, "Database schema mismatch (table or column missing). Run prisma db push / migrate deploy.");
            return res.status(500).json({
                success: false,
                code: errorCodes_js_1.ErrorCodes.INTERNAL_SERVER_ERROR,
                message: "Database schema is not up to date. Please run database migrations.",
            });
        }
    }
    // SyntaxError on JSON body parsing
    if (err instanceof SyntaxError && "body" in err) {
        return res.status(400).json({
            success: false,
            code: errorCodes_js_1.ErrorCodes.VALIDATION_ERROR,
            message: "Malformed JSON payload.",
        });
    }
    // Unexpected / Unhandled Error
    logger_js_1.logger.error({ err, requestId, url: req.url, method: req.method }, "Unhandled server error");
    return res.status(500).json({
        success: false,
        code: errorCodes_js_1.ErrorCodes.INTERNAL_SERVER_ERROR,
        message: "An unexpected error occurred. Please try again later.",
    });
};
exports.errorHandler = errorHandler;
