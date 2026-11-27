"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchSupabaseTable = fetchSupabaseTable;
exports.exportAllFromSupabase = exportAllFromSupabase;
exports.migrateData = migrateData;
exports.main = main;
const client_1 = require("@prisma/client");
const argon2_1 = __importDefault(require("argon2"));
const crypto_1 = __importDefault(require("crypto"));
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
/**
 * Fetch all records for a table from Supabase REST API with pagination
 */
async function fetchSupabaseTable(supabaseUrl, apiKey, table) {
    const records = [];
    const pageSize = 1000;
    let offset = 0;
    let hasMore = true;
    const baseUrl = supabaseUrl.replace(/\/+$/, "");
    while (hasMore) {
        const url = `${baseUrl}/rest/v1/${table}?select=*`;
        const res = await fetch(url, {
            method: "GET",
            headers: {
                apikey: apiKey,
                Authorization: `Bearer ${apiKey}`,
                Range: `${offset}-${offset + pageSize - 1}`,
                Prefer: "count=exact",
            },
        });
        if (!res.ok) {
            const errText = await res.text();
            // If table doesn't exist or 404, return empty list gracefully
            if (res.status === 404 || errText.includes("relation") || errText.includes("does not exist")) {
                console.warn(`[Supabase Migration] Table "${table}" not found in Supabase (HTTP ${res.status}). Skipping.`);
                return [];
            }
            throw new Error(`Failed to fetch table "${table}" from Supabase (${res.status}): ${errText}`);
        }
        const pageData = (await res.json());
        if (!Array.isArray(pageData) || pageData.length === 0) {
            break;
        }
        records.push(...pageData);
        if (pageData.length < pageSize) {
            hasMore = false;
        }
        else {
            offset += pageSize;
        }
    }
    return records;
}
/**
 * Extract all entities from Supabase REST API
 */
async function exportAllFromSupabase(supabaseUrl, apiKey) {
    console.log(`[Supabase Migration] Connecting to ${supabaseUrl}...`);
    const tables = [
        "profiles",
        "user_roles",
        "rooms",
        "room_images",
        "favorites",
        "viewing_requests",
        "conversations",
        "messages",
        "reports",
        "referrals",
        "reward_credits",
        "notification_preferences",
    ];
    const dump = {};
    for (const table of tables) {
        try {
            process.stdout.write(`Fetching ${table}... `);
            const data = await fetchSupabaseTable(supabaseUrl, apiKey, table);
            dump[table] = data;
            console.log(`✓ (${data.length} records)`);
        }
        catch (err) {
            console.error(`✗ Error: ${err.message}`);
            dump[table] = [];
        }
    }
    return dump;
}
/**
 * Core Migration Engine: Transforms and imports Supabase dump into PostgreSQL via Prisma
 */
async function migrateData(dump, prisma, options = {}) {
    const { dryRun = false, verbose = false, skipResets = false, appUrl = "https://yegnabet.com" } = options;
    const summary = {
        profiles: { extracted: dump.profiles?.length ?? 0, imported: 0, skipped: 0 },
        roles: { extracted: dump.user_roles?.length ?? 0, imported: 0, skipped: 0 },
        rooms: { extracted: dump.rooms?.length ?? 0, imported: 0, skipped: 0 },
        images: { extracted: dump.room_images?.length ?? 0, imported: 0, skipped: 0 },
        favorites: { extracted: dump.favorites?.length ?? 0, imported: 0, skipped: 0 },
        viewingRequests: { extracted: dump.viewing_requests?.length ?? 0, imported: 0, skipped: 0 },
        conversations: { extracted: dump.conversations?.length ?? 0, imported: 0, skipped: 0 },
        messages: { extracted: dump.messages?.length ?? 0, imported: 0, skipped: 0 },
        reports: { extracted: dump.reports?.length ?? 0, imported: 0, skipped: 0 },
        passwordResets: { generated: 0 },
        errors: [],
    };
    const validUserIds = new Set();
    const validRoomIds = new Set();
    const validConversationIds = new Set();
    // 1. Migrate Users / Profiles
    console.log(`\n--- Step 1: Migrating Profiles (${summary.profiles.extracted} records) ---`);
    const lockedPasswordHash = await argon2_1.default.hash(`MIGRATED_USER_PASSWORD_LOCKED_${crypto_1.default.randomUUID()}`, { type: argon2_1.default.argon2id });
    for (const p of dump.profiles ?? []) {
        try {
            const id = p.id;
            if (!id) {
                summary.profiles.skipped++;
                continue;
            }
            const email = (p.email ?? p.email_address ?? `${id}@migrated.yegnabet.local`).toLowerCase().trim();
            const name = p.name ?? p.full_name ?? p.display_name ?? "YegnaBet User";
            const phone = p.phone ?? p.phone_number ?? null;
            const avatarUrl = p.avatar_url ?? null;
            const statusRaw = String(p.status ?? "pending").toLowerCase();
            const status = statusRaw === "approved" ? client_1.ApprovalStatus.approved : statusRaw === "rejected" ? client_1.ApprovalStatus.rejected : client_1.ApprovalStatus.pending;
            const referralCode = p.referral_code ?? null;
            const createdAt = p.created_at ? new Date(p.created_at) : new Date();
            const updatedAt = p.updated_at ? new Date(p.updated_at) : new Date();
            if (!dryRun) {
                await prisma.user.upsert({
                    where: { id },
                    create: {
                        id,
                        email,
                        passwordHash: lockedPasswordHash,
                        name,
                        phone,
                        avatarUrl,
                        status,
                        referralCode,
                        createdAt,
                        updatedAt,
                    },
                    update: {
                        name,
                        phone,
                        avatarUrl,
                        status,
                        referralCode: referralCode ?? undefined,
                        updatedAt,
                    },
                });
                // Initialize default notification preferences if not present
                await prisma.notificationPreference.upsert({
                    where: { userId: id },
                    create: { userId: id },
                    update: {},
                });
            }
            validUserIds.add(id);
            summary.profiles.imported++;
            if (verbose)
                console.log(`  [Profile] Migrated ${email} (${id})`);
        }
        catch (err) {
            summary.profiles.skipped++;
            summary.errors.push(`Profile ${p.id}: ${err.message}`);
        }
    }
    // 2. Migrate User Roles
    console.log(`\n--- Step 2: Migrating User Roles (${summary.roles.extracted} records) ---`);
    for (const r of dump.user_roles ?? []) {
        try {
            const userId = r.user_id ?? r.userId;
            if (!userId || !validUserIds.has(userId)) {
                summary.roles.skipped++;
                continue;
            }
            const roleRaw = String(r.role ?? "").toLowerCase();
            const role = roleRaw === "admin" ? client_1.AppRole.admin : roleRaw === "owner" ? client_1.AppRole.owner : client_1.AppRole.renter;
            if (!dryRun) {
                await prisma.userRole.upsert({
                    where: { userId_role: { userId, role } },
                    create: {
                        userId,
                        role,
                        createdAt: r.created_at ? new Date(r.created_at) : new Date(),
                    },
                    update: {},
                });
            }
            summary.roles.imported++;
        }
        catch (err) {
            summary.roles.skipped++;
            summary.errors.push(`Role user ${r.user_id}: ${err.message}`);
        }
    }
    // Ensure every migrated user has at least one role (default: renter)
    if (!dryRun) {
        for (const userId of validUserIds) {
            const existing = await prisma.userRole.findFirst({ where: { userId } });
            if (!existing) {
                await prisma.userRole.create({
                    data: { userId, role: client_1.AppRole.renter },
                });
            }
        }
    }
    // 3. Migrate Rooms
    console.log(`\n--- Step 3: Migrating Rooms (${summary.rooms.extracted} records) ---`);
    for (const rm of dump.rooms ?? []) {
        try {
            const id = rm.id;
            const ownerId = rm.owner_id ?? rm.ownerId;
            if (!id || !ownerId || !validUserIds.has(ownerId)) {
                summary.rooms.skipped++;
                continue;
            }
            const title = rm.title ?? "Room Listing";
            const description = rm.description ?? title;
            const shortDescription = rm.short_description ?? rm.shortDescription ?? description.slice(0, 160);
            const size = Number(rm.size) || 0;
            const roomsCount = Number(rm.rooms_count ?? rm.roomsCount) || 1;
            const bathrooms = Number(rm.bathrooms) || 1;
            const price = Number(rm.price) || 0;
            const city = rm.city ?? "Addis Ababa";
            const area = rm.area ?? "Bole";
            const facilities = Array.isArray(rm.facilities) ? rm.facilities : [];
            const isAvailable = rm.is_available ?? rm.isAvailable ?? true;
            const statusRaw = String(rm.status ?? "pending").toLowerCase();
            const status = statusRaw === "approved" ? client_1.ApprovalStatus.approved : statusRaw === "rejected" ? client_1.ApprovalStatus.rejected : client_1.ApprovalStatus.pending;
            const isFeatured = rm.is_featured ?? rm.isFeatured ?? false;
            const boostExpiresAt = rm.boost_expires_at ? new Date(rm.boost_expires_at) : null;
            const latitude = rm.latitude ? Number(rm.latitude) : null;
            const longitude = rm.longitude ? Number(rm.longitude) : null;
            const createdAt = rm.created_at ? new Date(rm.created_at) : new Date();
            const updatedAt = rm.updated_at ? new Date(rm.updated_at) : new Date();
            if (!dryRun) {
                await prisma.room.upsert({
                    where: { id },
                    create: {
                        id,
                        title,
                        description,
                        shortDescription,
                        size,
                        roomsCount,
                        bathrooms,
                        price,
                        city,
                        area,
                        facilities,
                        isAvailable,
                        ownerId,
                        status,
                        isFeatured,
                        boostExpiresAt,
                        latitude,
                        longitude,
                        createdAt,
                        updatedAt,
                    },
                    update: {
                        title,
                        description,
                        shortDescription,
                        size,
                        roomsCount,
                        bathrooms,
                        price,
                        city,
                        area,
                        facilities,
                        isAvailable,
                        status,
                        isFeatured,
                        boostExpiresAt,
                        latitude,
                        longitude,
                        updatedAt,
                    },
                });
            }
            validRoomIds.add(id);
            summary.rooms.imported++;
            if (verbose)
                console.log(`  [Room] Migrated "${title}" (${id})`);
        }
        catch (err) {
            summary.rooms.skipped++;
            summary.errors.push(`Room ${rm.id}: ${err.message}`);
        }
    }
    // 4. Migrate Room Images
    console.log(`\n--- Step 4: Migrating Room Images (${summary.images.extracted} records) ---`);
    for (const img of dump.room_images ?? []) {
        try {
            const id = img.id;
            const roomId = img.room_id ?? img.roomId;
            const url = img.url;
            if (!id || !roomId || !url || !validRoomIds.has(roomId)) {
                summary.images.skipped++;
                continue;
            }
            const description = img.description ?? null;
            const displayOrder = Number(img.display_order ?? img.displayOrder) || 0;
            const createdAt = img.created_at ? new Date(img.created_at) : new Date();
            if (!dryRun) {
                await prisma.roomImage.upsert({
                    where: { id },
                    create: {
                        id,
                        roomId,
                        url,
                        description,
                        displayOrder,
                        createdAt,
                    },
                    update: {
                        url,
                        description,
                        displayOrder,
                    },
                });
            }
            summary.images.imported++;
        }
        catch (err) {
            summary.images.skipped++;
            summary.errors.push(`RoomImage ${img.id}: ${err.message}`);
        }
    }
    // 5. Migrate Favorites
    console.log(`\n--- Step 5: Migrating Favorites (${summary.favorites.extracted} records) ---`);
    for (const fav of dump.favorites ?? []) {
        try {
            const id = fav.id;
            const userId = fav.user_id ?? fav.userId;
            const roomId = fav.room_id ?? fav.roomId;
            if (!userId || !roomId || !validUserIds.has(userId) || !validRoomIds.has(roomId)) {
                summary.favorites.skipped++;
                continue;
            }
            if (!dryRun) {
                const existing = await prisma.favorite.findFirst({
                    where: { userId, roomId },
                });
                if (!existing) {
                    await prisma.favorite.create({
                        data: {
                            ...(id ? { id } : {}),
                            userId,
                            roomId,
                            createdAt: fav.created_at ? new Date(fav.created_at) : new Date(),
                        },
                    });
                }
            }
            summary.favorites.imported++;
        }
        catch (err) {
            summary.favorites.skipped++;
            summary.errors.push(`Favorite ${fav.id}: ${err.message}`);
        }
    }
    // 6. Migrate Viewing Requests
    console.log(`\n--- Step 6: Migrating Viewing Requests (${summary.viewingRequests.extracted} records) ---`);
    for (const vr of dump.viewing_requests ?? []) {
        try {
            const id = vr.id;
            const userId = vr.user_id ?? vr.userId;
            const roomId = vr.room_id ?? vr.roomId;
            if (!id || !userId || !roomId || !validUserIds.has(userId) || !validRoomIds.has(roomId)) {
                summary.viewingRequests.skipped++;
                continue;
            }
            const requestedDate = vr.requested_date ?? vr.requestedDate ?? new Date().toISOString().split("T")[0];
            const requestedTime = vr.requested_time ?? vr.requestedTime ?? "14:00";
            const message = vr.message ?? null;
            const statusRaw = String(vr.status ?? "pending").toLowerCase();
            const status = statusRaw === "accepted"
                ? client_1.ViewingStatus.accepted
                : statusRaw === "rejected"
                    ? client_1.ViewingStatus.rejected
                    : statusRaw === "completed"
                        ? client_1.ViewingStatus.completed
                        : client_1.ViewingStatus.pending;
            if (!dryRun) {
                await prisma.viewingRequest.upsert({
                    where: { id },
                    create: {
                        id,
                        userId,
                        roomId,
                        requestedDate,
                        requestedTime,
                        message,
                        status,
                        createdAt: vr.created_at ? new Date(vr.created_at) : new Date(),
                    },
                    update: {
                        requestedDate,
                        requestedTime,
                        message,
                        status,
                    },
                });
            }
            summary.viewingRequests.imported++;
        }
        catch (err) {
            summary.viewingRequests.skipped++;
            summary.errors.push(`ViewingRequest ${vr.id}: ${err.message}`);
        }
    }
    // 7. Migrate Conversations & Messages
    console.log(`\n--- Step 7: Migrating Conversations (${summary.conversations.extracted} records) ---`);
    for (const conv of dump.conversations ?? []) {
        try {
            const id = conv.id;
            const roomId = conv.room_id ?? conv.roomId;
            const renterId = conv.renter_id ?? conv.renterId;
            const ownerId = conv.owner_id ?? conv.ownerId;
            if (!id ||
                !roomId ||
                !renterId ||
                !ownerId ||
                !validRoomIds.has(roomId) ||
                !validUserIds.has(renterId) ||
                !validUserIds.has(ownerId)) {
                summary.conversations.skipped++;
                continue;
            }
            const lastMessage = conv.last_message ?? conv.lastMessage ?? null;
            const createdAt = conv.created_at ? new Date(conv.created_at) : new Date();
            const updatedAt = conv.updated_at ? new Date(conv.updated_at) : new Date();
            if (!dryRun) {
                await prisma.conversation.upsert({
                    where: { id },
                    create: {
                        id,
                        roomId,
                        renterId,
                        ownerId,
                        lastMessage,
                        createdAt,
                        updatedAt,
                    },
                    update: {
                        lastMessage,
                        updatedAt,
                    },
                });
            }
            validConversationIds.add(id);
            summary.conversations.imported++;
        }
        catch (err) {
            summary.conversations.skipped++;
            summary.errors.push(`Conversation ${conv.id}: ${err.message}`);
        }
    }
    console.log(`\n--- Step 8: Migrating Messages (${summary.messages.extracted} records) ---`);
    for (const msg of dump.messages ?? []) {
        try {
            const id = msg.id;
            const conversationId = msg.conversation_id ?? msg.conversationId;
            const senderId = msg.sender_id ?? msg.senderId;
            const content = msg.content;
            if (!id ||
                !conversationId ||
                !senderId ||
                !content ||
                !validConversationIds.has(conversationId) ||
                !validUserIds.has(senderId)) {
                summary.messages.skipped++;
                continue;
            }
            const isRead = msg.is_read ?? msg.isRead ?? false;
            const createdAt = msg.created_at ? new Date(msg.created_at) : new Date();
            if (!dryRun) {
                await prisma.message.upsert({
                    where: { id },
                    create: {
                        id,
                        conversationId,
                        senderId,
                        content,
                        isRead,
                        createdAt,
                    },
                    update: {
                        content,
                        isRead,
                    },
                });
            }
            summary.messages.imported++;
        }
        catch (err) {
            summary.messages.skipped++;
            summary.errors.push(`Message ${msg.id}: ${err.message}`);
        }
    }
    // 8. Migrate Reports
    console.log(`\n--- Step 9: Migrating Reports (${summary.reports.extracted} records) ---`);
    for (const rep of dump.reports ?? []) {
        try {
            const id = rep.id;
            const reporterId = rep.reporter_id ?? rep.reporterId;
            const roomId = rep.room_id ?? rep.roomId;
            if (!id || !reporterId || !roomId || !validUserIds.has(reporterId) || !validRoomIds.has(roomId)) {
                summary.reports.skipped++;
                continue;
            }
            const reason = rep.reason ?? "Flagged Listing";
            const details = rep.details ?? null;
            const statusRaw = String(rep.status ?? "pending").toLowerCase();
            const status = statusRaw === "reviewed"
                ? client_1.ReportStatus.reviewed
                : statusRaw === "dismissed"
                    ? client_1.ReportStatus.dismissed
                    : statusRaw === "actioned"
                        ? client_1.ReportStatus.actioned
                        : client_1.ReportStatus.pending;
            const adminNotes = rep.admin_notes ?? rep.adminNotes ?? null;
            const createdAt = rep.created_at ? new Date(rep.created_at) : new Date();
            if (!dryRun) {
                await prisma.report.upsert({
                    where: { id },
                    create: {
                        id,
                        reporterId,
                        roomId,
                        reason,
                        details,
                        status,
                        adminNotes,
                        createdAt,
                    },
                    update: {
                        reason,
                        details,
                        status,
                        adminNotes,
                    },
                });
            }
            summary.reports.imported++;
        }
        catch (err) {
            summary.reports.skipped++;
            summary.errors.push(`Report ${rep.id}: ${err.message}`);
        }
    }
    // 9. Generate Password Reset Tokens for Migrated Users
    if (!skipResets) {
        console.log(`\n--- Step 10: Generating Password Reset Tokens for Migrated Users ---`);
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days validity for migration
        for (const userId of validUserIds) {
            try {
                const rawToken = crypto_1.default.randomBytes(32).toString("hex");
                const tokenHash = crypto_1.default.createHash("sha256").update(rawToken).digest("hex");
                if (!dryRun) {
                    // Invalidate any old tokens
                    await prisma.passwordResetToken.deleteMany({
                        where: { userId },
                    });
                    await prisma.passwordResetToken.create({
                        data: {
                            userId,
                            tokenHash,
                            expiresAt,
                        },
                    });
                }
                summary.passwordResets.generated++;
                if (verbose) {
                    console.log(`  [Reset Link] User ${userId}: ${appUrl}/reset-password?token=${rawToken}`);
                }
            }
            catch (err) {
                summary.errors.push(`PasswordReset user ${userId}: ${err.message}`);
            }
        }
    }
    // 10. Audit Log for Migration Execution
    if (!dryRun && summary.profiles.imported > 0) {
        try {
            const firstUserId = Array.from(validUserIds)[0];
            await prisma.auditLog.create({
                data: {
                    userId: firstUserId,
                    action: "SUPABASE_DATA_MIGRATION",
                    resourceType: "SYSTEM",
                    resourceId: "MIGRATION_RUN",
                    metadata: {
                        migratedUsers: summary.profiles.imported,
                        migratedRooms: summary.rooms.imported,
                        migratedImages: summary.images.imported,
                        migratedConversations: summary.conversations.imported,
                        passwordResets: summary.passwordResets.generated,
                        timestamp: new Date().toISOString(),
                    },
                },
            });
        }
        catch (err) {
            console.warn("Audit log creation warning:", err.message);
        }
    }
    return summary;
}
/**
 * Main CLI entrypoint
 */
async function main() {
    const args = process.argv.slice(2);
    const dryRun = args.includes("--dry-run");
    const verbose = args.includes("--verbose");
    const skipResets = args.includes("--skip-resets");
    const exportOnlyIndex = args.indexOf("--export-only");
    const fileIndex = args.indexOf("--file");
    const exportOnlyPath = exportOnlyIndex !== -1 ? args[exportOnlyIndex + 1] : null;
    const fromFilePath = fileIndex !== -1 ? args[fileIndex + 1] : null;
    console.log("=================================================");
    console.log("     YEGNA-BET SUPABASE -> POSTGRES MIGRATION    ");
    console.log("=================================================");
    console.log(`Mode: ${dryRun ? "DRY RUN (No database writes)" : "LIVE WRITE"}`);
    console.log(`Verbose: ${verbose ? "YES" : "NO"}`);
    console.log(`Generate Password Resets: ${skipResets ? "NO" : "YES"}`);
    let dump;
    if (fromFilePath) {
        console.log(`\nLoading data from local file: ${fromFilePath}`);
        const content = await promises_1.default.readFile(path_1.default.resolve(process.cwd(), fromFilePath), "utf8");
        dump = JSON.parse(content);
    }
    else {
        const supabaseUrl = process.env.SUPABASE_URL || "https://vgoveognqogibqzdnnsy.supabase.co";
        const apiKey = process.env.SUPABASE_SERVICE_ROLE_KEY ||
            process.env.SUPABASE_ANON_KEY ||
            "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZnb3Zlb2ducW9naWJxemRubnN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc3NDEzNjIsImV4cCI6MjA4MzMxNzM2Mn0.u4YgbX1rZ17F1oRmwkeZYGmn5dacXRqmysdK8eMAr4w";
        dump = await exportAllFromSupabase(supabaseUrl, apiKey);
        if (exportOnlyPath) {
            const target = path_1.default.resolve(process.cwd(), exportOnlyPath);
            await promises_1.default.writeFile(target, JSON.stringify(dump, null, 2), "utf8");
            console.log(`\n✓ Exported Supabase data to ${target}`);
            return;
        }
    }
    const prisma = new client_1.PrismaClient();
    try {
        const summary = await migrateData(dump, prisma, {
            dryRun,
            verbose,
            skipResets,
            appUrl: process.env.APP_URL || "https://yegnabet.com",
        });
        console.log("\n=================================================");
        console.log("               MIGRATION SUMMARY                 ");
        console.log("=================================================");
        console.table({
            Profiles: { ...summary.profiles },
            Roles: { ...summary.roles },
            Rooms: { ...summary.rooms },
            Images: { ...summary.images },
            Favorites: { ...summary.favorites },
            Viewings: { ...summary.viewingRequests },
            Conversations: { ...summary.conversations },
            Messages: { ...summary.messages },
            Reports: { ...summary.reports },
        });
        console.log(`Password Reset Tokens Generated: ${summary.passwordResets.generated}`);
        if (summary.errors.length > 0) {
            console.log(`\nEncountered ${summary.errors.length} non-fatal warning(s):`);
            summary.errors.slice(0, 10).forEach((e) => console.log(`  ! ${e}`));
            if (summary.errors.length > 10)
                console.log(`  ... and ${summary.errors.length - 10} more`);
        }
        console.log("\n✓ Migration process completed successfully.");
    }
    finally {
        await prisma.$disconnect();
    }
}
// Auto-run if executed directly via tsx / node
if (process.argv[1] && process.argv[1].endsWith("migrateFromSupabase.ts")) {
    main().catch((err) => {
        console.error("\nFATAL MIGRATION ERROR:", err);
        process.exit(1);
    });
}
