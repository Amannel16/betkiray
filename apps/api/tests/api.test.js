"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const auth_js_1 = require("../src/middleware/auth.js");
const validate_js_1 = require("../src/middleware/validate.js");
const errorHandler_js_1 = require("../src/middleware/errorHandler.js");
const AppError_js_1 = require("../src/errors/AppError.js");
const errorCodes_js_1 = require("../src/errors/errorCodes.js");
const shared_1 = require("@yegnabet/shared");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_js_1 = require("../src/config/env.js");
const prisma_js_1 = require("../src/db/prisma.js");
(0, node_test_1.describe)("Middleware & Handler Unit Tests", () => {
    let req;
    let res;
    let nextCalledWith;
    const next = (err) => {
        nextCalledWith = err;
    };
    (0, node_test_1.beforeEach)(() => {
        req = { headers: {}, body: {}, params: {}, query: {} };
        res = {
            statusCode: 200,
            headers: {},
            jsonData: null,
            status(code) {
                this.statusCode = code;
                return this;
            },
            json(data) {
                this.jsonData = data;
                return this;
            },
        };
        nextCalledWith = undefined;
    });
    (0, node_test_1.describe)("Validation Middleware (validate)", () => {
        (0, node_test_1.it)("should pass next() with valid payload", async () => {
            req.body = {
                email: "valid@example.com",
                password: "ValidPassword123!",
                name: "Abebe",
                role: "renter",
            };
            const middleware = (0, validate_js_1.validate)({ body: shared_1.registerSchema });
            await middleware(req, res, next);
            node_assert_1.default.strictEqual(nextCalledWith, undefined);
        });
        (0, node_test_1.it)("should reject owner registration without a contact phone", async () => {
            req.body = {
                email: "owner@example.com",
                password: "ValidPassword123!",
                name: "Room Owner",
                role: shared_1.AppRole.OWNER,
            };
            const middleware = (0, validate_js_1.validate)({ body: shared_1.registerSchema });
            await middleware(req, res, next);
            node_assert_1.default.ok(nextCalledWith instanceof AppError_js_1.AppError);
            node_assert_1.default.strictEqual(nextCalledWith.code, errorCodes_js_1.ErrorCodes.VALIDATION_ERROR);
            node_assert_1.default.match(nextCalledWith.message, /contact phone is required/i);
        });
        (0, node_test_1.it)("should accept owner registration with a valid contact phone", async () => {
            req.body = {
                email: "owner@example.com",
                password: "ValidPassword123!",
                name: "Room Owner",
                role: shared_1.AppRole.OWNER,
                phone: "+251912345678",
            };
            const middleware = (0, validate_js_1.validate)({ body: shared_1.registerSchema });
            await middleware(req, res, next);
            node_assert_1.default.strictEqual(nextCalledWith, undefined);
            node_assert_1.default.strictEqual(req.body.phone, "+251912345678");
        });
        (0, node_test_1.it)("should call next(AppError) with VALIDATION_ERROR on invalid payload", async () => {
            req.body = {
                email: "not-an-email",
                password: "short",
            };
            const middleware = (0, validate_js_1.validate)({ body: shared_1.registerSchema });
            await middleware(req, res, next);
            node_assert_1.default.ok(nextCalledWith instanceof AppError_js_1.AppError);
            node_assert_1.default.strictEqual(nextCalledWith.code, errorCodes_js_1.ErrorCodes.VALIDATION_ERROR);
            node_assert_1.default.ok(nextCalledWith.details);
        });
    });
    (0, node_test_1.describe)("Authentication Middleware (authenticate)", () => {
        (0, node_test_1.it)("should return 401 AUTH_UNAUTHORIZED when Authorization header is missing", async () => {
            await (0, auth_js_1.authenticate)(req, res, next);
            node_assert_1.default.ok(nextCalledWith instanceof AppError_js_1.AppError);
            node_assert_1.default.strictEqual(nextCalledWith.statusCode, 401);
            node_assert_1.default.strictEqual(nextCalledWith.code, errorCodes_js_1.ErrorCodes.AUTH_UNAUTHORIZED);
        });
        (0, node_test_1.it)("should return 401 AUTH_INVALID_TOKEN when token is malformed", async () => {
            req.headers["authorization"] = "Bearer completely-invalid-token";
            await (0, auth_js_1.authenticate)(req, res, next);
            node_assert_1.default.ok(nextCalledWith instanceof AppError_js_1.AppError);
            node_assert_1.default.strictEqual(nextCalledWith.statusCode, 401);
            node_assert_1.default.strictEqual(nextCalledWith.code, errorCodes_js_1.ErrorCodes.AUTH_INVALID_TOKEN);
        });
        (0, node_test_1.it)("should attach user to req and call next() with valid token", async () => {
            const token = jsonwebtoken_1.default.sign({ userId: "user-123", email: "user@test.com" }, env_js_1.env.JWT_ACCESS_SECRET);
            req.headers["authorization"] = `Bearer ${token}`;
            prisma_js_1.prisma.user = {
                findUnique: async () => ({
                    id: "user-123",
                    email: "user@test.com",
                    name: "User Test",
                    status: shared_1.ApprovalStatus.APPROVED,
                    roles: [{ role: "renter" }],
                }),
            };
            await (0, auth_js_1.authenticate)(req, res, next);
            node_assert_1.default.strictEqual(nextCalledWith, undefined);
            node_assert_1.default.strictEqual(req.user.id, "user-123");
            node_assert_1.default.strictEqual(req.user.status, shared_1.ApprovalStatus.APPROVED);
        });
    });
    (0, node_test_1.describe)("RBAC Authorization Middleware (requireRole)", () => {
        (0, node_test_1.it)("should allow access if user has one of the allowed roles", () => {
            req.user = { roles: [shared_1.AppRole.OWNER, shared_1.AppRole.RENTER] };
            const middleware = (0, auth_js_1.requireRole)(shared_1.AppRole.OWNER, shared_1.AppRole.ADMIN);
            middleware(req, res, next);
            node_assert_1.default.strictEqual(nextCalledWith, undefined);
        });
        (0, node_test_1.it)("should forbid access with 403 FORBIDDEN_INSUFFICIENT_ROLE if role doesn't match", () => {
            req.user = { roles: [shared_1.AppRole.RENTER] };
            const middleware = (0, auth_js_1.requireRole)(shared_1.AppRole.ADMIN);
            middleware(req, res, next);
            node_assert_1.default.ok(nextCalledWith instanceof AppError_js_1.AppError);
            node_assert_1.default.strictEqual(nextCalledWith.statusCode, 403);
            node_assert_1.default.strictEqual(nextCalledWith.code, errorCodes_js_1.ErrorCodes.FORBIDDEN_INSUFFICIENT_ROLE);
        });
    });
    (0, node_test_1.describe)("Approval Gate Middleware (requireApproved)", () => {
        (0, node_test_1.it)("should allow approved user through", () => {
            req.user = { status: shared_1.ApprovalStatus.APPROVED, roles: [shared_1.AppRole.RENTER] };
            (0, auth_js_1.requireApproved)(req, res, next);
            node_assert_1.default.strictEqual(nextCalledWith, undefined);
        });
        (0, node_test_1.it)("should allow admin through even if status is not approved", () => {
            req.user = { status: shared_1.ApprovalStatus.PENDING, roles: [shared_1.AppRole.ADMIN] };
            (0, auth_js_1.requireApproved)(req, res, next);
            node_assert_1.default.strictEqual(nextCalledWith, undefined);
        });
        (0, node_test_1.it)("should reject pending non-admin user with 403 FORBIDDEN_NOT_APPROVED", () => {
            req.user = { status: shared_1.ApprovalStatus.PENDING, roles: [shared_1.AppRole.RENTER] };
            (0, auth_js_1.requireApproved)(req, res, next);
            node_assert_1.default.ok(nextCalledWith instanceof AppError_js_1.AppError);
            node_assert_1.default.strictEqual(nextCalledWith.statusCode, 403);
            node_assert_1.default.strictEqual(nextCalledWith.code, errorCodes_js_1.ErrorCodes.FORBIDDEN_NOT_APPROVED);
        });
    });
    (0, node_test_1.describe)("Centralized Error Handler (errorHandler)", () => {
        (0, node_test_1.it)("should format AppError into standardized JSON response", () => {
            const appErr = AppError_js_1.AppError.notFound(errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND, "Listing does not exist.");
            (0, errorHandler_js_1.errorHandler)(appErr, req, res, next);
            node_assert_1.default.strictEqual(res.statusCode, 404);
            node_assert_1.default.strictEqual(res.jsonData.code, errorCodes_js_1.ErrorCodes.ROOM_NOT_FOUND);
            node_assert_1.default.strictEqual(res.jsonData.message, "Listing does not exist.");
        });
    });
});
