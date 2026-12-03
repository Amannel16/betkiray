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
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const authService_js_1 = require("../src/services/authService.js");
const userRepository_js_1 = require("../src/repositories/userRepository.js");
const tokenRepository_js_1 = require("../src/repositories/tokenRepository.js");
const shared_1 = require("@yegnabet/shared");
const argon2 = __importStar(require("argon2"));
(0, node_test_1.describe)("AuthService", () => {
    let authService;
    (0, node_test_1.beforeEach)(() => {
        node_test_1.mock.restoreAll();
        authService = new authService_js_1.AuthService();
    });
    (0, node_test_1.describe)("register", () => {
        (0, node_test_1.it)("should successfully register a new user in pending approval status", async () => {
            node_test_1.mock.method(userRepository_js_1.userRepository, "findByEmail", async () => null);
            node_test_1.mock.method(userRepository_js_1.userRepository, "findByReferralCode", async () => null);
            const mockCreatedUser = {
                id: "user-123",
                email: "abebe@example.com",
                name: "Abebe Bikila",
                phone: "+251911223344",
                status: shared_1.ApprovalStatus.PENDING,
                referralCode: "AB12CD",
                roles: [{ role: "renter" }],
            };
            node_test_1.mock.method(userRepository_js_1.userRepository, "create", async () => mockCreatedUser);
            node_test_1.mock.method(tokenRepository_js_1.tokenRepository, "saveRefreshToken", async () => ({}));
            const result = await authService.register({
                email: "abebe@example.com",
                password: "SecurePassword123!",
                name: "Abebe Bikila",
                phone: "+251911223344",
                role: shared_1.AppRole.RENTER,
            });
            node_assert_1.default.strictEqual(result.user.id, "user-123");
            node_assert_1.default.strictEqual(result.user.email, "abebe@example.com");
            node_assert_1.default.strictEqual(result.user.status, shared_1.ApprovalStatus.PENDING);
            node_assert_1.default.ok(result.accessToken);
            node_assert_1.default.ok(result.refreshToken);
        });
        (0, node_test_1.it)("should throw conflict error if email is already registered", async () => {
            node_test_1.mock.method(userRepository_js_1.userRepository, "findByEmail", async () => ({ id: "existing" }));
            await node_assert_1.default.rejects(async () => {
                await authService.register({
                    email: "existing@example.com",
                    password: "password123",
                    name: "Test",
                    role: shared_1.AppRole.RENTER,
                });
            }, {
                name: "AppError",
                message: /already exists/i,
            });
        });
    });
    (0, node_test_1.describe)("login", () => {
        (0, node_test_1.it)("should authenticate with valid credentials and return tokens", async () => {
            const passwordHash = await argon2.hash("Password123!", { type: argon2.argon2id });
            const mockUser = {
                id: "user-456",
                email: "kebede@example.com",
                name: "Kebede",
                passwordHash,
                status: shared_1.ApprovalStatus.PENDING,
                referralCode: "KB456",
                roles: [{ role: "owner" }],
            };
            node_test_1.mock.method(userRepository_js_1.userRepository, "findByEmail", async () => mockUser);
            node_test_1.mock.method(tokenRepository_js_1.tokenRepository, "saveRefreshToken", async () => ({}));
            const result = await authService.login({
                email: "kebede@example.com",
                password: "Password123!",
            });
            node_assert_1.default.strictEqual(result.user.id, "user-456");
            node_assert_1.default.strictEqual(result.user.role, shared_1.AppRole.OWNER);
            node_assert_1.default.ok(result.accessToken);
            node_assert_1.default.ok(result.refreshToken);
        });
        (0, node_test_1.it)("should reject login with wrong password", async () => {
            const passwordHash = await argon2.hash("CorrectPassword!", { type: argon2.argon2id });
            const mockUser = {
                id: "user-456",
                email: "kebede@example.com",
                passwordHash,
                roles: [{ role: "renter" }],
            };
            node_test_1.mock.method(userRepository_js_1.userRepository, "findByEmail", async () => mockUser);
            await node_assert_1.default.rejects(async () => {
                await authService.login({
                    email: "kebede@example.com",
                    password: "WrongPassword!",
                });
            }, {
                name: "AppError",
                message: /invalid email or password/i,
            });
        });
    });
    (0, node_test_1.describe)("refreshToken rotation & reuse detection", () => {
        (0, node_test_1.it)("should rotate valid refresh token to a new one in the same family", async () => {
            const validStoredToken = {
                id: "token-1",
                family: "family-uuid-1",
                isRevoked: false,
                expiresAt: new Date(Date.now() + 1000000),
                user: {
                    id: "user-1",
                    email: "user@test.com",
                    roles: [{ role: "renter" }],
                },
            };
            node_test_1.mock.method(tokenRepository_js_1.tokenRepository, "findRefreshToken", async () => validStoredToken);
            let revokedId = "";
            node_test_1.mock.method(tokenRepository_js_1.tokenRepository, "revokeRefreshToken", async (id) => {
                revokedId = id;
                return {};
            });
            let savedFamily = "";
            node_test_1.mock.method(tokenRepository_js_1.tokenRepository, "saveRefreshToken", async (data) => {
                savedFamily = data.family;
                return {};
            });
            const result = await authService.refreshToken("raw-valid-token");
            node_assert_1.default.ok(result.accessToken);
            node_assert_1.default.ok(result.refreshToken);
            node_assert_1.default.strictEqual(revokedId, "token-1");
            node_assert_1.default.strictEqual(savedFamily, "family-uuid-1");
        });
        (0, node_test_1.it)("should revoke the ENTIRE token family when a revoked token is reused (replay attack)", async () => {
            const compromisedToken = {
                id: "token-old",
                family: "compromised-family-99",
                isRevoked: true, // Already revoked!
                expiresAt: new Date(Date.now() + 1000000),
                user: { id: "user-1" },
            };
            node_test_1.mock.method(tokenRepository_js_1.tokenRepository, "findRefreshToken", async () => compromisedToken);
            let revokedFamily = "";
            node_test_1.mock.method(tokenRepository_js_1.tokenRepository, "revokeTokenFamily", async (fam) => {
                revokedFamily = fam;
                return {};
            });
            await node_assert_1.default.rejects(async () => {
                await authService.refreshToken("replayed-token");
            }, {
                name: "AppError",
                message: /token reuse detected/i,
            });
            // Must have revoked all tokens in that family
            node_assert_1.default.strictEqual(revokedFamily, "compromised-family-99");
        });
        (0, node_test_1.it)("should throw unauthorized AppError when refresh token is missing", async () => {
            await node_assert_1.default.rejects(async () => {
                await authService.refreshToken(undefined);
            }, {
                name: "AppError",
                statusCode: 401,
                message: /invalid refresh token/i,
            });
        });
    });
});
