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
const migrateFromSupabase_js_1 = require("../scripts/migrateFromSupabase.js");
(0, node_test_1.describe)("Phase 8: Supabase Data Migration Engine", () => {
    const mockDump = {
        profiles: [
            {
                id: "11111111-1111-1111-1111-111111111111",
                email: "landlord@yegnabet.com",
                name: "Abebe Kebede",
                phone: "+251911223344",
                status: "approved",
                referral_code: "ABEBE123",
                created_at: "2025-01-10T12:00:00.000Z",
            },
            {
                id: "22222222-2222-2222-2222-222222222222",
                email: "renter@yegnabet.com",
                name: "Tigist Haile",
                phone: "+251922334455",
                status: "approved",
                created_at: "2025-01-12T14:30:00.000Z",
            },
        ],
        user_roles: [
            {
                user_id: "11111111-1111-1111-1111-111111111111",
                role: "owner",
            },
            {
                user_id: "22222222-2222-2222-2222-222222222222",
                role: "renter",
            },
        ],
        rooms: [
            {
                id: "33333333-3333-3333-3333-333333333333",
                owner_id: "11111111-1111-1111-1111-111111111111",
                title: "Modern 2-Bedroom in Bole",
                description: "Spacious and fully furnished apartment near Edna Mall.",
                short_description: "Modern apartment near Edna Mall",
                price: 15000,
                size: 85,
                rooms_count: 2,
                bathrooms: 1,
                city: "Addis Ababa",
                area: "Bole",
                facilities: ["WiFi", "Water Tank", "Security"],
                is_available: true,
                status: "approved",
                is_featured: true,
                latitude: 8.995,
                longitude: 38.789,
                created_at: "2025-01-15T09:00:00.000Z",
            },
            // Room referencing invalid owner to test skip resilience
            {
                id: "99999999-9999-9999-9999-999999999999",
                owner_id: "00000000-0000-0000-0000-000000000000",
                title: "Orphaned Room",
                price: 5000,
            },
        ],
        room_images: [
            {
                id: "44444444-4444-4444-4444-444444444444",
                room_id: "33333333-3333-3333-3333-333333333333",
                url: "https://storage.yegnabet.com/rooms/living_room.webp",
                description: "Living Room Area",
                display_order: 0,
            },
        ],
        favorites: [
            {
                id: "55555555-5555-5555-5555-555555555555",
                user_id: "22222222-2222-2222-2222-222222222222",
                room_id: "33333333-3333-3333-3333-333333333333",
            },
        ],
        viewing_requests: [
            {
                id: "66666666-6666-6666-6666-666666666666",
                user_id: "22222222-2222-2222-2222-222222222222",
                room_id: "33333333-3333-3333-3333-333333333333",
                requested_date: "2025-02-01",
                requested_time: "15:00",
                status: "accepted",
            },
        ],
        conversations: [
            {
                id: "77777777-7777-7777-7777-777777777777",
                room_id: "33333333-3333-3333-3333-333333333333",
                renter_id: "22222222-2222-2222-2222-222222222222",
                owner_id: "11111111-1111-1111-1111-111111111111",
                last_message: "Is this still available for viewing?",
            },
        ],
        messages: [
            {
                id: "88888888-8888-8888-8888-888888888888",
                conversation_id: "77777777-7777-7777-7777-777777777777",
                sender_id: "22222222-2222-2222-2222-222222222222",
                content: "Is this still available for viewing?",
                is_read: true,
            },
        ],
        reports: [
            {
                id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
                reporter_id: "22222222-2222-2222-2222-222222222222",
                room_id: "33333333-3333-3333-3333-333333333333",
                reason: "Price typo in description",
                status: "reviewed",
            },
        ],
    };
    (0, node_test_1.default)("Dry Run Mode: extracts and validates all entities without writing to DB", async () => {
        // Mock prisma that tracks calls
        let upsertCalled = false;
        const mockPrisma = {
            user: { upsert: () => { upsertCalled = true; } },
            room: { upsert: () => { upsertCalled = true; } },
        };
        const summary = await (0, migrateFromSupabase_js_1.migrateData)(mockDump, mockPrisma, { dryRun: true });
        strict_1.default.equal(upsertCalled, false, "Dry run should not call prisma upsert");
        strict_1.default.equal(summary.profiles.extracted, 2);
        strict_1.default.equal(summary.profiles.imported, 2);
        strict_1.default.equal(summary.rooms.extracted, 2);
        strict_1.default.equal(summary.rooms.imported, 1, "Only room with valid owner should be marked imported");
        strict_1.default.equal(summary.rooms.skipped, 1, "Orphaned room should be skipped");
        strict_1.default.equal(summary.images.imported, 1);
        strict_1.default.equal(summary.favorites.imported, 1);
        strict_1.default.equal(summary.viewingRequests.imported, 1);
        strict_1.default.equal(summary.conversations.imported, 1);
        strict_1.default.equal(summary.messages.imported, 1);
        strict_1.default.equal(summary.reports.imported, 1);
        strict_1.default.equal(summary.passwordResets.generated, 2, "Both valid users should have password resets generated");
    });
    (0, node_test_1.default)("Live Mode: persists records into PostgreSQL models and creates password reset tokens", async () => {
        const dbState = {
            users: [],
            userRoles: [],
            rooms: [],
            roomImages: [],
            favorites: [],
            viewingRequests: [],
            conversations: [],
            messages: [],
            reports: [],
            passwordResetTokens: [],
            auditLogs: [],
        };
        const mockPrisma = {
            user: {
                upsert: async ({ create, update, where }) => {
                    const idx = dbState.users.findIndex((u) => u.id === where.id);
                    if (idx >= 0) {
                        dbState.users[idx] = { ...dbState.users[idx], ...update };
                        return dbState.users[idx];
                    }
                    dbState.users.push(create);
                    return create;
                },
            },
            notificationPreference: {
                upsert: async () => ({}),
            },
            userRole: {
                upsert: async ({ create }) => {
                    dbState.userRoles.push(create);
                    return create;
                },
                findFirst: async ({ where }) => {
                    return dbState.userRoles.find((r) => r.userId === where.userId) || null;
                },
                create: async ({ data }) => {
                    dbState.userRoles.push(data);
                    return data;
                },
            },
            room: {
                upsert: async ({ create, update, where }) => {
                    const idx = dbState.rooms.findIndex((r) => r.id === where.id);
                    if (idx >= 0) {
                        dbState.rooms[idx] = { ...dbState.rooms[idx], ...update };
                        return dbState.rooms[idx];
                    }
                    dbState.rooms.push(create);
                    return create;
                },
            },
            roomImage: {
                upsert: async ({ create }) => {
                    dbState.roomImages.push(create);
                    return create;
                },
            },
            favorite: {
                findFirst: async ({ where }) => {
                    return dbState.favorites.find((f) => f.userId === where.userId && f.roomId === where.roomId) || null;
                },
                create: async ({ data }) => {
                    dbState.favorites.push(data);
                    return data;
                },
            },
            viewingRequest: {
                upsert: async ({ create }) => {
                    dbState.viewingRequests.push(create);
                    return create;
                },
            },
            conversation: {
                upsert: async ({ create }) => {
                    dbState.conversations.push(create);
                    return create;
                },
            },
            message: {
                upsert: async ({ create }) => {
                    dbState.messages.push(create);
                    return create;
                },
            },
            report: {
                upsert: async ({ create }) => {
                    dbState.reports.push(create);
                    return create;
                },
            },
            passwordResetToken: {
                deleteMany: async () => { },
                create: async ({ data }) => {
                    dbState.passwordResetTokens.push(data);
                    return data;
                },
            },
            auditLog: {
                create: async ({ data }) => {
                    dbState.auditLogs.push(data);
                    return data;
                },
            },
        };
        const summary = await (0, migrateFromSupabase_js_1.migrateData)(mockDump, mockPrisma, { dryRun: false });
        strict_1.default.equal(summary.profiles.imported, 2);
        strict_1.default.equal(summary.rooms.imported, 1);
        strict_1.default.equal(dbState.users.length, 2);
        strict_1.default.equal(dbState.rooms.length, 1);
        strict_1.default.equal(dbState.rooms[0].title, "Modern 2-Bedroom in Bole");
        strict_1.default.equal(dbState.rooms[0].facilities.length, 3);
        strict_1.default.equal(dbState.roomImages.length, 1);
        strict_1.default.equal(dbState.favorites.length, 1);
        strict_1.default.equal(dbState.viewingRequests.length, 1);
        strict_1.default.equal(dbState.conversations.length, 1);
        strict_1.default.equal(dbState.messages.length, 1);
        strict_1.default.equal(dbState.reports.length, 1);
        // Verify Password Reset Tokens
        strict_1.default.equal(dbState.passwordResetTokens.length, 2);
        for (const tokenRecord of dbState.passwordResetTokens) {
            strict_1.default.ok(tokenRecord.tokenHash, "Token hash must be non-empty SHA256 string");
            strict_1.default.equal(tokenRecord.tokenHash.length, 64, "SHA-256 hex string must be 64 characters");
            strict_1.default.ok(tokenRecord.expiresAt > new Date(), "Expiration must be in the future");
        }
        // Verify User Passwords are secure locked hashes
        for (const u of dbState.users) {
            strict_1.default.ok(u.passwordHash.startsWith("$argon2id$"), "User password must be initialized with argon2id hash");
        }
        // Verify Audit Log was generated
        strict_1.default.equal(dbState.auditLogs.length, 1);
        strict_1.default.equal(dbState.auditLogs[0].action, "SUPABASE_DATA_MIGRATION");
    });
    (0, node_test_1.default)("Idempotency: running migration multiple times does not corrupt or duplicate data", async () => {
        const dbState = {
            users: [],
            rooms: [],
            favorites: [],
            passwordResetTokens: [],
        };
        const mockPrisma = {
            user: {
                upsert: async ({ create, update, where }) => {
                    const idx = dbState.users.findIndex((u) => u.id === where.id);
                    if (idx >= 0) {
                        dbState.users[idx] = { ...dbState.users[idx], ...update };
                        return dbState.users[idx];
                    }
                    dbState.users.push(create);
                    return create;
                },
            },
            notificationPreference: { upsert: async () => ({}) },
            userRole: {
                upsert: async () => ({}),
                findFirst: async () => ({ id: "role-1" }),
            },
            room: {
                upsert: async ({ create, update, where }) => {
                    const idx = dbState.rooms.findIndex((r) => r.id === where.id);
                    if (idx >= 0) {
                        dbState.rooms[idx] = { ...dbState.rooms[idx], ...update };
                        return dbState.rooms[idx];
                    }
                    dbState.rooms.push(create);
                    return create;
                },
            },
            roomImage: { upsert: async () => ({}) },
            favorite: {
                findFirst: async ({ where }) => {
                    return dbState.favorites.find((f) => f.userId === where.userId && f.roomId === where.roomId) || null;
                },
                create: async ({ data }) => {
                    dbState.favorites.push(data);
                    return data;
                },
            },
            viewingRequest: { upsert: async () => ({}) },
            conversation: { upsert: async () => ({}) },
            message: { upsert: async () => ({}) },
            report: { upsert: async () => ({}) },
            passwordResetToken: {
                deleteMany: async () => { dbState.passwordResetTokens = []; },
                create: async ({ data }) => {
                    dbState.passwordResetTokens.push(data);
                    return data;
                },
            },
            auditLog: { create: async () => ({}) },
        };
        // Run 1
        const summary1 = await (0, migrateFromSupabase_js_1.migrateData)(mockDump, mockPrisma, { dryRun: false });
        // Run 2
        const summary2 = await (0, migrateFromSupabase_js_1.migrateData)(mockDump, mockPrisma, { dryRun: false });
        strict_1.default.equal(summary1.profiles.imported, 2);
        strict_1.default.equal(summary2.profiles.imported, 2);
        strict_1.default.equal(dbState.users.length, 2, "Users count must remain 2 after re-run");
        strict_1.default.equal(dbState.rooms.length, 1, "Rooms count must remain 1 after re-run");
        strict_1.default.equal(dbState.favorites.length, 1, "Favorites count must remain 1 after re-run");
    });
});
