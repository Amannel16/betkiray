"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireApproved = exports.requireRole = exports.optionalAuth = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_js_1 = require("../config/env.js");
const AppError_js_1 = require("../errors/AppError.js");
const errorCodes_js_1 = require("../errors/errorCodes.js");
const prisma_js_1 = require("../db/prisma.js");
const shared_1 = require("@yegnabet/shared");
const authenticate = async (req, _res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw AppError_js_1.AppError.unauthorized(errorCodes_js_1.ErrorCodes.AUTH_UNAUTHORIZED, "Authentication token is missing.");
        }
        const token = authHeader.split(" ")[1];
        let payload;
        try {
            payload = jsonwebtoken_1.default.verify(token, env_js_1.env.JWT_ACCESS_SECRET);
        }
        catch (jwtErr) {
            if (jwtErr instanceof jsonwebtoken_1.default.TokenExpiredError) {
                throw AppError_js_1.AppError.unauthorized(errorCodes_js_1.ErrorCodes.AUTH_TOKEN_EXPIRED, "Access token has expired.");
            }
            throw AppError_js_1.AppError.unauthorized(errorCodes_js_1.ErrorCodes.AUTH_INVALID_TOKEN, "Invalid access token.");
        }
        const user = await prisma_js_1.prisma.user.findUnique({
            where: { id: payload.userId },
            include: { roles: true },
        });
        if (!user || user.deletedAt) {
            throw AppError_js_1.AppError.unauthorized(errorCodes_js_1.ErrorCodes.AUTH_UNAUTHORIZED, "User account no longer exists.");
        }
        const roles = user.roles.map((r) => r.role);
        const priority = [shared_1.AppRole.ADMIN, shared_1.AppRole.OWNER, shared_1.AppRole.RENTER];
        const primaryRole = priority.find((r) => roles.includes(r)) ?? shared_1.AppRole.RENTER;
        req.user = {
            id: user.id,
            email: user.email,
            name: user.name,
            status: user.status,
            roles,
            primaryRole,
        };
        next();
    }
    catch (error) {
        next(error);
    }
};
exports.authenticate = authenticate;
const optionalAuth = async (req, _res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return next();
    }
    try {
        const token = authHeader.split(" ")[1];
        const payload = jsonwebtoken_1.default.verify(token, env_js_1.env.JWT_ACCESS_SECRET);
        const user = await prisma_js_1.prisma.user.findUnique({
            where: { id: payload.userId },
            include: { roles: true },
        });
        if (user && !user.deletedAt) {
            const roles = user.roles.map((r) => r.role);
            const priority = [shared_1.AppRole.ADMIN, shared_1.AppRole.OWNER, shared_1.AppRole.RENTER];
            const primaryRole = priority.find((r) => roles.includes(r)) ?? shared_1.AppRole.RENTER;
            req.user = {
                id: user.id,
                email: user.email,
                name: user.name,
                status: user.status,
                roles,
                primaryRole,
            };
        }
    }
    catch {
        // Ignore invalid tokens for optional auth
    }
    next();
};
exports.optionalAuth = optionalAuth;
const requireRole = (...allowedRoles) => {
    return (req, _res, next) => {
        if (!req.user) {
            return next(AppError_js_1.AppError.unauthorized());
        }
        const hasRole = req.user.roles.some((r) => allowedRoles.includes(r));
        if (!hasRole) {
            return next(AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_INSUFFICIENT_ROLE, `Requires one of the following roles: ${allowedRoles.join(", ")}`));
        }
        next();
    };
};
exports.requireRole = requireRole;
const requireApproved = (req, _res, next) => {
    if (!req.user) {
        return next(AppError_js_1.AppError.unauthorized());
    }
    // Admins are always considered approved
    if (req.user.roles.includes(shared_1.AppRole.ADMIN)) {
        return next();
    }
    if (req.user.status !== shared_1.ApprovalStatus.APPROVED) {
        return next(AppError_js_1.AppError.forbidden(errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_APPROVED, "Your account is pending administrator approval."));
    }
    next();
};
exports.requireApproved = requireApproved;
