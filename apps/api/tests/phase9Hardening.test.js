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
const node_test_1 = __importStar(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const phoneVerificationService_js_1 = require("../src/services/sms/phoneVerificationService.js");
const smsProvider_js_1 = require("../src/services/sms/smsProvider.js");
const duplicateDetectionService_js_1 = require("../src/services/duplicateDetectionService.js");
const paymentService_js_1 = require("../src/services/payment/paymentService.js");
(0, node_test_1.describe)("Phase 9: Feature Hardening & Improvements", () => {
    (0, node_test_1.describe)("Phone Verification & SMS OTP Abstraction", () => {
        (0, node_test_1.default)("Ethiopian phone normalization", () => {
            strict_1.default.equal((0, phoneVerificationService_js_1.normalizeEthiopianPhone)("0911223344"), "+251911223344");
            strict_1.default.equal((0, phoneVerificationService_js_1.normalizeEthiopianPhone)("251911223344"), "+251911223344");
            strict_1.default.equal((0, phoneVerificationService_js_1.normalizeEthiopianPhone)("+251911223344"), "+251911223344");
            strict_1.default.equal((0, phoneVerificationService_js_1.normalizeEthiopianPhone)("0712345678"), "+251712345678");
            strict_1.default.throws(() => (0, phoneVerificationService_js_1.normalizeEthiopianPhone)("12345"), /Invalid Ethiopian phone number/);
            strict_1.default.throws(() => (0, phoneVerificationService_js_1.normalizeEthiopianPhone)("0811223344"), /Invalid Ethiopian phone number/);
        });
        (0, node_test_1.default)("SMS OTP lifecycle with mock provider", async () => {
            const mockSms = new smsProvider_js_1.MockSmsProvider();
            (0, smsProvider_js_1.setSmsProvider)(mockSms);
            // In-memory mock store
            const dbStore = {};
            const userStore = {
                "user-1": { id: "user-1", phone: null, phoneVerified: false },
            };
            const mockPrisma = {
                phoneVerification: {
                    findUnique: async ({ where }) => dbStore[where.phone] || null,
                    upsert: async ({ create, update, where }) => {
                        dbStore[where.phone] = { ...(dbStore[where.phone] || create), ...update };
                        return dbStore[where.phone];
                    },
                    update: async ({ where, data }) => {
                        if (data.attempts?.increment) {
                            dbStore[where.phone].attempts = (dbStore[where.phone].attempts || 0) + 1;
                        }
                        return dbStore[where.phone];
                    },
                    delete: async ({ where }) => {
                        delete dbStore[where.phone];
                    },
                },
                user: {
                    update: async ({ where, data }) => {
                        userStore[where.id] = { ...userStore[where.id], ...data };
                        return userStore[where.id];
                    },
                },
            };
            const service = new phoneVerificationService_js_1.PhoneVerificationService();
            service.prisma = mockPrisma;
            // 1. Send OTP
            const phone = "0911223344";
            const normalized = "+251911223344";
            // Mock the module-level prisma via property injection on service
            const origPrisma = (await Promise.resolve().then(() => __importStar(require("../src/db/prisma.js")))).prisma;
            Object.assign(origPrisma, mockPrisma);
            const sendResult = await service.sendOtp("user-1", phone);
            strict_1.default.equal(sendResult.success, true);
            strict_1.default.equal(sendResult.phone, normalized);
            strict_1.default.equal(mockSms.sentMessages.length, 1);
            strict_1.default.ok(mockSms.sentMessages[0].message.includes("YegnaBet verification code"));
            // Extract generated OTP from message
            const match = mockSms.sentMessages[0].message.match(/\b\d{6}\b/);
            strict_1.default.ok(match, "Message must contain 6-digit code");
            const code = match[0];
            // 2. Reject incorrect OTP
            await strict_1.default.rejects(() => service.verifyOtp("user-1", phone, "000000"), /Incorrect verification code/);
            // 3. Accept correct OTP and mark verified
            const verifyResult = await service.verifyOtp("user-1", phone, code);
            strict_1.default.equal(verifyResult.success, true);
            strict_1.default.equal(userStore["user-1"].phoneVerified, true);
            strict_1.default.equal(userStore["user-1"].phone, normalized);
        });
    });
    (0, node_test_1.describe)("Duplicate Listing Detection Engine", () => {
        (0, node_test_1.default)("Trigram & Word similarity algorithms", () => {
            const s1 = "Spacious 2-Bedroom Apartment in Bole";
            const s2 = "Spacious 2 Bedroom Apartment in Bole";
            const s3 = "Cozy Studio in Kazanchis";
            const simHigh = (0, duplicateDetectionService_js_1.computeTrigramSimilarity)(s1, s2);
            const simLow = (0, duplicateDetectionService_js_1.computeTrigramSimilarity)(s1, s3);
            const jaccardHigh = (0, duplicateDetectionService_js_1.computeWordJaccard)(s1, s2);
            strict_1.default.ok(simHigh > 0.85, "Near identical titles should have > 0.85 similarity");
            strict_1.default.ok(simLow < 0.3, "Different titles should have low similarity");
            strict_1.default.ok(jaccardHigh > 0.75, "Matching words should have high Jaccard score");
        });
        (0, node_test_1.default)("Flags duplicate when title, area, price and specs closely match", async () => {
            const origPrisma = (await Promise.resolve().then(() => __importStar(require("../src/db/prisma.js")))).prisma;
            const existingRoom = {
                id: "room-orig",
                title: "Modern 2-Bedroom in Bole near Edna Mall",
                description: "Furnished apartment with backup generator and security.",
                area: "Bole",
                city: "Addis Ababa",
                price: 20000,
                roomsCount: 2,
                bathrooms: 2,
                deletedAt: null,
            };
            const mockPrisma = {
                room: {
                    findMany: async () => [existingRoom],
                },
            };
            Object.assign(origPrisma, mockPrisma);
            const service = new duplicateDetectionService_js_1.DuplicateDetectionService();
            // Test Candidate A: Clear duplicate
            const duplicateCandidate = {
                title: "Modern 2 Bedroom in Bole near Edna Mall",
                area: "Bole",
                city: "Addis Ababa",
                price: 20000,
                roomsCount: 2,
                bathrooms: 2,
            };
            const dupResult = await service.detectDuplicate(duplicateCandidate);
            strict_1.default.equal(dupResult.isDuplicate, true);
            strict_1.default.equal(dupResult.duplicateOfId, "room-orig");
            strict_1.default.ok(dupResult.score >= 0.75);
            // Test Candidate B: Legitimate different property
            const uniqueCandidate = {
                title: "Commercial Office Space in Mexico Square",
                area: "Mexico",
                city: "Addis Ababa",
                price: 50000,
                roomsCount: 4,
                bathrooms: 2,
            };
            const uniqueResult = await service.detectDuplicate(uniqueCandidate);
            strict_1.default.equal(uniqueResult.isDuplicate, false);
            strict_1.default.ok(uniqueResult.score < 0.5);
        });
    });
    (0, node_test_1.describe)("Payment Gateway & Boost Processing (Chapa / Telebirr)", () => {
        (0, node_test_1.default)("Checkout creation and webhook boost activation lifecycle", async () => {
            const origPrisma = (await Promise.resolve().then(() => __importStar(require("../src/db/prisma.js")))).prisma;
            const roomData = {
                id: "room-boost-1",
                title: "Penthouse in Sarbet",
                ownerId: "owner-1",
                isFeatured: false,
                boostExpiresAt: null,
                deletedAt: null,
            };
            let paymentRecord = null;
            let roomUpdated = false;
            const mockPrisma = {
                room: {
                    findUnique: async () => roomData,
                    update: async ({ data }) => {
                        Object.assign(roomData, data);
                        roomUpdated = true;
                        return roomData;
                    },
                },
                payment: {
                    create: async ({ data }) => {
                        paymentRecord = { id: "pay-1", ...data };
                        return paymentRecord;
                    },
                    findUnique: async () => paymentRecord ? { ...paymentRecord, room: roomData } : null,
                    update: async ({ data }) => {
                        Object.assign(paymentRecord, data);
                        return paymentRecord;
                    },
                },
                notification: {
                    create: async () => ({ id: "notif-1" }),
                },
            };
            Object.assign(origPrisma, mockPrisma);
            const paymentService = new paymentService_js_1.PaymentService();
            // 1. Initialize Boost Checkout
            const checkout = await paymentService.createBoostCheckout({
                userId: "owner-1",
                roomId: "room-boost-1",
                days: 7,
                provider: "mock",
                userEmail: "owner@yegnabet.com",
                userName: "Abebe Kebede",
            });
            strict_1.default.equal(checkout.amount, 7 * 50); // 350 ETB
            strict_1.default.equal(checkout.currency, "ETB");
            strict_1.default.ok(checkout.checkoutUrl.includes("checkout.yegnabet.com"));
            strict_1.default.equal(paymentRecord.status, "pending");
            // 2. Process Gateway Webhook
            const webhookPayload = {
                trx_ref: checkout.transactionId,
                status: "success",
                amount: 350,
                currency: "ETB",
            };
            const webhookResult = await paymentService.processWebhook("mock", {}, webhookPayload);
            strict_1.default.equal(webhookResult.success, true);
            strict_1.default.equal(webhookResult.status, "completed");
            // Verify room has been boosted
            strict_1.default.equal(roomUpdated, true);
            strict_1.default.equal(roomData.isFeatured, true);
            strict_1.default.ok(roomData.boostExpiresAt);
            strict_1.default.ok(roomData.boostExpiresAt > new Date());
            strict_1.default.equal(paymentRecord.status, "completed");
            // 3. Webhook Idempotency: Duplicate delivery should not re-process
            const replayResult = await paymentService.processWebhook("mock", {}, webhookPayload);
            strict_1.default.equal(replayResult.success, true);
            strict_1.default.equal(replayResult.alreadyProcessed, true);
        });
    });
});
