"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
const errorCodes_js_1 = require("./errorCodes.js");
class AppError extends Error {
    statusCode;
    code;
    details;
    isOperational;
    constructor(statusCode, code, message, details) {
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
    static badRequest(code, message, details) {
        return new AppError(400, code, message, details);
    }
    static unauthorized(code = errorCodes_js_1.ErrorCodes.AUTH_UNAUTHORIZED, message = "Unauthorized") {
        return new AppError(401, code, message);
    }
    static forbidden(code, message = "Access forbidden") {
        return new AppError(403, code, message);
    }
    static notFound(code = errorCodes_js_1.ErrorCodes.NOT_FOUND, message = "Resource not found") {
        return new AppError(404, code, message);
    }
    static conflict(code, message) {
        return new AppError(409, code, message);
    }
    static tooManyRequests(code = errorCodes_js_1.ErrorCodes.RATE_LIMIT_EXCEEDED, message = "Too many requests. Please try again later.") {
        return new AppError(429, code, message);
    }
    static internal(message = "Internal server error") {
        return new AppError(500, errorCodes_js_1.ErrorCodes.INTERNAL_SERVER_ERROR, message);
    }
}
exports.AppError = AppError;
