# YegnaBet Supabase-to-Node/Postgres Migration Plan

## 1. Executive Summary

This document details the complete audit of the YegnaBet codebase across both the web app (`roommate-finder`) and mobile app (`yegnabet-mobile`). It maps every Supabase dependency (Supabase Auth, Postgres tables, RLS policies, DB triggers, Storage, Realtime, and Edge Functions) to its replacement in the new architecture:
- **Monorepo:** pnpm workspaces (`apps/api`, `apps/web`, `apps/mobile`, `packages/shared`, `packages/i18n`)
- **Backend API:** Node.js 20 + TypeScript + Express + Prisma ORM + PostgreSQL 16 (with PostGIS & `pg_trgm`)
- **Background Jobs:** BullMQ + Redis for asynchronous Telegram broadcasting and notifications
- **Realtime:** Socket.IO with Redis adapter replacing Supabase Realtime
- **File Storage:** S3-compatible storage abstraction (local MinIO / production S3/R2/Cloudinary) with `sharp` processing
- **Frontend & Mobile Clients:** Axios/fetch wrapper with JWT access token + httpOnly refresh cookie (web) and Expo SecureStore (mobile)

---

## 2. Supabase Usage Inventory & Migration Mapping

### 2.1 Supabase Auth & Profile Management

| Supabase Feature / Method | Location(s) | Behavior | New API Route & Service Method |
| :--- | :--- | :--- | :--- |
| `supabase.auth.signUp({ email, password, options: { data: { name, role, referred_by_code } } })` | Web `useAuth.tsx`, Mobile `AuthContext.tsx` | Creates user in `auth.users`, triggers profile & role creation, default notification preferences, welcome notification, and referral tracking. | `POST /api/v1/auth/register`<br>`authService.register()` |
| `supabase.auth.signInWithPassword({ email, password })` | Web `useAuth.tsx`, Mobile `AuthContext.tsx` | Verifies credentials, returns access & refresh tokens, returns profile & role status. | `POST /api/v1/auth/login`<br>`authService.login()` |
| `supabase.auth.signOut()` | Web `useAuth.tsx`, Mobile `AuthContext.tsx` | Revokes current session tokens. | `POST /api/v1/auth/logout`<br>`authService.logout()` |
| `supabase.auth.getSession()` & `onAuthStateChange` | Web `useAuth.tsx`, Mobile `AuthContext.tsx` | Client session hydration and automatic token refresh listener. | `GET /api/v1/auth/me`<br>`POST /api/v1/auth/refresh`<br>Auth interceptor in `api.ts` |
| `supabase.from("profiles").select("*").eq("id", userId)` | Web `useAuth.tsx`, `Profile.tsx`, Mobile `AuthContext.tsx` | Fetches current user profile, approval status, referral code. | `GET /api/v1/users/me`<br>`userService.getProfile()` |
| `supabase.from("user_roles").select("role").eq("user_id", userId)` | Web `useAuth.tsx`, Mobile `AuthContext.tsx` | Fetches assigned roles (`admin`, `owner`, `renter`). | Included in `GET /api/v1/auth/me` and `GET /api/v1/users/me` response payload |
| N/A (New requirement) | N/A | Logout all active sessions for a user, token family reuse detection. | `POST /api/v1/auth/logout-all`<br>`authService.logoutAll()` |
| N/A (New requirement) | N/A | Password reset and email verification workflows. | `POST /api/v1/auth/forgot-password`<br>`POST /api/v1/auth/reset-password`<br>`POST /api/v1/auth/change-password` |

---

### 2.2 Rooms & Images Management

| Supabase Feature / Method | Location(s) | Behavior | New API Route & Service Method |
| :--- | :--- | :--- | :--- |
| `supabase.from("rooms").select("*, images:room_images(...)").eq("status", "approved").eq("is_available", true)...` | Web `rooms.ts`, `Rooms.tsx`, Mobile `rooms.ts`, `RoomsScreen.tsx` | Browse approved rooms with filters (city, minPrice, maxPrice, facilities), sort by featured desc, created_at desc, and cursor pagination. | `GET /api/v1/rooms`<br>`roomService.getApprovedRooms(filters, cursor, limit)` |
| `supabase.from("rooms").select("*, images:room_images(...)").eq("id", id).maybeSingle()` + profile lookup | Web `rooms.ts`, `RoomDetail.tsx`, Mobile `rooms.ts`, `RoomDetailScreen.tsx` | Room details with owner info. Owner phone is only exposed if authenticated and approved. | `GET /api/v1/rooms/:id`<br>`roomService.getRoomById(id, requestingUser)` |
| `supabase.from("rooms").select("*, images(...)").eq("owner_id", user.id)` | Web `OwnerRoomList.tsx`, Mobile `OwnerRoomsScreen.tsx` | Landlord views their listed rooms. | `GET /api/v1/rooms/owner/me`<br>`roomService.getOwnerRooms(ownerId)` |
| `supabase.from("rooms").insert(...)` | Web `RoomForm.tsx`, Mobile `RoomFormScreen.tsx` | Landlord creates new room listing (status initialized to `pending`). | `POST /api/v1/rooms`<br>`roomService.createRoom(ownerId, data)` |
| `supabase.from("rooms").update(...)` | Web `RoomForm.tsx`, Mobile `RoomFormScreen.tsx` | Landlord updates their room listing. | `PATCH /api/v1/rooms/:id`<br>`roomService.updateRoom(id, ownerId, data)` |
| `supabase.from("rooms").delete().eq("id", id)` | Web `OwnerRoomList.tsx`, Mobile `OwnerRoomsScreen.tsx` | Soft delete room listing (`deleted_at = now()`). | `DELETE /api/v1/rooms/:id`<br>`roomService.deleteRoom(id, ownerId)` |
| `supabase.from("rooms").update({ is_available }).eq("id", id)` | Mobile `rooms.ts`, `OwnerRoomsScreen.tsx` | Landlord toggles room availability ("Mark as Rented"). | `PATCH /api/v1/rooms/:id/availability`<br>`roomService.setAvailability(id, ownerId, isAvailable)` |
| `supabase.storage.from("room-images").upload(...)` + `getPublicUrl` | Web `RoomForm.tsx`, Mobile `uploads.ts` | Uploads image files, obtains URL. | `POST /api/v1/rooms/:id/images`<br>`roomImageService.upload(roomId, ownerId, files)` (sharp EXIF stripping, thumbnail generation, webp conversion) |
| `supabase.from("room_images").insert(...)` / `delete(...)` | Web `RoomForm.tsx`, Mobile `RoomFormScreen.tsx` | Manage room image order and descriptions. | `PUT /api/v1/rooms/:id/images/reorder`<br>`DELETE /api/v1/rooms/:id/images/:imageId`<br>`PATCH /api/v1/rooms/:id/images/:imageId` |

---

### 2.3 Favorites

| Supabase Feature / Method | Location(s) | Behavior | New API Route & Service Method |
| :--- | :--- | :--- | :--- |
| `supabase.from("favorites").select("room_id").eq("user_id", userId)` | Mobile `FavoritesScreen.tsx`, `RoomsScreen.tsx`, Web `Favorites.tsx` | Fetch list of favorited room IDs or hydrated favorite room cards. | `GET /api/v1/favorites`<br>`favoriteService.getUserFavorites(userId)` |
| `supabase.from("favorites").insert({ user_id, room_id })` | Web `RoomDetail.tsx`, Mobile `RoomDetailScreen.tsx`, `RoomsScreen.tsx` | Add room to user's favorites (requires approved user). | `POST /api/v1/favorites/:roomId`<br>`favoriteService.addFavorite(userId, roomId)` |
| `supabase.from("favorites").delete().eq("user_id", ...).eq("room_id", ...)` | Web `RoomDetail.tsx`, Mobile `FavoritesScreen.tsx`, `RoomsScreen.tsx` | Remove room from user's favorites. | `DELETE /api/v1/favorites/:roomId`<br>`favoriteService.removeFavorite(userId, roomId)` |

---

### 2.4 Notifications & Preferences

| Supabase Feature / Method | Location(s) | Behavior | New API Route & Service Method |
| :--- | :--- | :--- | :--- |
| `supabase.from("notifications").select("*").eq("user_id", ...).order("created_at", { ascending: false })` | Web `useNotifications.tsx`, Mobile `NotificationsScreen.tsx` | Fetch user notifications and compute unread count. | `GET /api/v1/notifications`<br>`notificationService.getUserNotifications(userId, query)` |
| Realtime subscription `supabase.channel("notifications-${userId}").on("postgres_changes", ...)` | Web `useNotifications.tsx`, Mobile `NotificationsScreen.tsx`, `RoomsScreen.tsx` | Pushes new notifications in realtime. | Socket.IO event `notification:new`<br>`socketService.emitToUser(userId, 'notification:new', data)` |
| `supabase.from("notifications").update({ is_read: true }).eq("id", id)` | Web `useNotifications.tsx`, Mobile `NotificationsScreen.tsx` | Marks single notification as read. | `PATCH /api/v1/notifications/:id/read`<br>`notificationService.markAsRead(userId, id)` |
| `supabase.from("notifications").update({ is_read: true }).eq("user_id", ...).eq("is_read", false)` | Web `useNotifications.tsx`, Mobile `NotificationsScreen.tsx` | Marks all notifications as read. | `POST /api/v1/notifications/read-all`<br>`notificationService.markAllAsRead(userId)` |
| `supabase.from("notifications").delete().eq("id", id)` | Web `useNotifications.tsx` | Deletes a notification. | `DELETE /api/v1/notifications/:id`<br>`notificationService.deleteNotification(userId, id)` |
| `supabase.from("notification_preferences").select(...)` / `update(...)` | Web `NotificationSettings.tsx` | Get or update in-app / email notification category toggles. | `GET /api/v1/notifications/preferences`<br>`PUT /api/v1/notifications/preferences`<br>`notificationPreferenceService.*` |

---

### 2.5 In-App Messaging (Conversations & Messages)

| Supabase Feature / Method | Location(s) | Behavior | New API Route & Service Method |
| :--- | :--- | :--- | :--- |
| `supabase.from("conversations").select(...)` | Web `Messages.tsx`, Mobile `rooms.ts`, `MessagesScreen.tsx` | List all conversations for the authenticated user (as renter or owner). | `GET /api/v1/conversations`<br>`conversationService.getUserConversations(userId)` |
| `supabase.from("conversations").select("id").eq("room_id", ...).eq("renter_id", ...)` / `insert(...)` | Web `MessageOwnerButton.tsx`, Mobile `rooms.ts` | Retrieve existing or create new conversation thread between renter & owner. | `POST /api/v1/conversations`<br>`conversationService.getOrCreateConversation(renterId, roomId)` |
| `supabase.from("messages").select("*").eq("conversation_id", activeId).order("created_at", { ascending: true })` | Web `Messages.tsx`, Mobile `rooms.ts`, `ChatScreen.tsx` | Load message history for a conversation. | `GET /api/v1/conversations/:id/messages`<br>`conversationService.getMessages(userId, conversationId)` |
| `supabase.from("messages").insert(...)` + update `conversations.last_message` | Web `Messages.tsx`, Mobile `rooms.ts`, `ChatScreen.tsx` | Send a new message, updates last message and timestamp. | `POST /api/v1/conversations/:id/messages`<br>`conversationService.sendMessage(userId, conversationId, content)` |
| Realtime subscription `supabase.channel("messages-${activeId}").on("postgres_changes", ...)` | Web `Messages.tsx`, Mobile `ChatScreen.tsx` | Receive new message in real-time. | Socket.IO event `message:new`<br>`socketService.emitToConversation(conversationId, 'message:new', data)` |

---

### 2.6 Viewing Requests (Tour Scheduling)

| Supabase Feature / Method | Location(s) | Behavior | New API Route & Service Method |
| :--- | :--- | :--- | :--- |
| `supabase.from("viewing_requests").insert({ user_id, room_id, requested_date, requested_time, message })` | Web `ScheduleViewingDialog.tsx`, Mobile `rooms.ts` | Renter schedules a viewing tour. | `POST /api/v1/viewing-requests`<br>`viewingService.createRequest(userId, data)` |
| `supabase.from("viewing_requests").select("*, rooms(...), profiles(...)")` | Web `ViewingRequests.tsx`, Mobile `rooms.ts`, `ViewingRequestsScreen.tsx` | Landlord views requests for their rooms; renter views their bookings. | `GET /api/v1/viewing-requests`<br>`viewingService.getUserViewingRequests(userId, role)` |
| `supabase.from("viewing_requests").update({ status }).eq("id", id)` | Web `ViewingRequests.tsx`, Mobile `rooms.ts`, `ViewingRequestsScreen.tsx` | Landlord accepts/declines/reschedules/completes request. Emits notification to renter. | `PATCH /api/v1/viewing-requests/:id/status`<br>`viewingService.updateStatus(userId, id, status)` |

---

### 2.7 Reports Moderation

| Supabase Feature / Method | Location(s) | Behavior | New API Route & Service Method |
| :--- | :--- | :--- | :--- |
| `supabase.from("reports").insert({ reporter_id, room_id, reason, details })` | Web `ReportListingDialog.tsx`, Mobile `rooms.ts` | Renter flags a fraudulent/incorrect listing. | `POST /api/v1/reports`<br>`reportService.createReport(userId, data)` |
| `supabase.from("reports").select("*, rooms(...), profiles(...)")` | Web `ReportManagement.tsx`, Mobile `rooms.ts`, `AdminReportsScreen.tsx` | Admins view submitted reports. | `GET /api/v1/admin/reports`<br>`adminReportService.getAllReports()` |
| `supabase.from("reports").update({ status })` / reject listing | Web `ReportManagement.tsx`, Mobile `AdminReportsScreen.tsx` | Admin resolves, actiones, or dismisses report, or rejects room. | `PATCH /api/v1/admin/reports/:id`<br>`adminReportService.updateReportStatus(id, status)` |

---

### 2.8 Referrals & Reward Credits & Listing Boosts

| Supabase Feature / Method | Location(s) | Behavior | New API Route & Service Method |
| :--- | :--- | :--- | :--- |
| `supabase.from("referrals").select("status").eq("referrer_id", user.id)` | Web `Profile.tsx`, Mobile `ProfileScreen.tsx` | Count user referrals and converted referrals. | `GET /api/v1/users/me/referrals`<br>`referralService.getUserReferrals(userId)` |
| `supabase.from("reward_credits").select(...).eq("user_id", user.id).eq("consumed", false)` | Web `BoostManager.tsx`, `Profile.tsx`, Mobile `ProfileScreen.tsx` | List unused boost credit rewards. | `GET /api/v1/users/me/rewards`<br>`rewardService.getUserRewards(userId)` |
| `supabase.from("rooms").update({ is_featured: true, boost_expires_at })` + consume credit | Web `BoostManager.tsx`, Mobile `rooms.ts`, `OwnerRoomsScreen.tsx` | Apply boost credits to feature a room listing until expiry. | `POST /api/v1/boosts`<br>`boostService.applyBoost(userId, roomId, creditId \| days)` |
| `supabase.from("referrals").select(...)` (Admin stats) | Web `ReferralStats.tsx`, Mobile `AdminStatsScreen.tsx` | Admin referral program analytics & top referrers leaderboard. | `GET /api/v1/admin/referrals/analytics`<br>`referralService.getAdminAnalytics()` |

---

### 2.9 Admin Moderation & Platform Analytics

| Supabase Feature / Method | Location(s) | Behavior | New API Route & Service Method |
| :--- | :--- | :--- | :--- |
| Profiles & Rooms count queries | Web `AdminStats.tsx`, Mobile `AdminStatsScreen.tsx` | Admin dashboard overview metrics. | `GET /api/v1/admin/stats`<br>`adminService.getStats()` |
| `supabase.from("profiles").select(...)` with status/role filter | Web `UserManagement.tsx`, Mobile `AdminUsersScreen.tsx` | Admin lists and searches all users. | `GET /api/v1/admin/users`<br>`adminService.getUsers(query)` |
| `supabase.from("profiles").update({ status }).eq("id", userId)` | Web `UserManagement.tsx`, Mobile `AdminUsersScreen.tsx` | Admin approves or rejects pending user. (Approval triggers referral conversion trigger!). | `PATCH /api/v1/admin/users/:id/status`<br>`adminService.setUserStatus(id, status, reason)` |
| `supabase.from("rooms").select(...)` with status filter | Web `RoomManagement.tsx`, Mobile `AdminRoomsScreen.tsx` | Admin lists all room listings with owner info. | `GET /api/v1/admin/rooms`<br>`adminService.getRooms(query)` |
| `supabase.from("rooms").update({ status }).eq("id", roomId)` | Web `RoomManagement.tsx`, Mobile `rooms.ts` | Admin approves or rejects room listing. (Approval triggers Telegram posting queue!). | `PATCH /api/v1/admin/rooms/:id/status`<br>`adminService.setRoomStatus(id, status, reason)` |
| `supabase.functions.invoke("post-room-to-telegram", ...)` | Web `RoomManagement.tsx`, Mobile `rooms.ts` | Direct trigger of Telegram edge function. | Handled automatically in backend `adminService.setRoomStatus()` by enqueueing a BullMQ job + `POST /api/v1/admin/rooms/:id/telegram-repost` for manual retries. |

---

## 3. Database Functions, Triggers & RLS Policies Mapping

### 3.1 DB Triggers & Functions to Backend Services

1. **`handle_new_user()` on `auth.users` insert**:
   - *Previous:* Generates referral code, creates `profiles` record, inserts default `user_roles` ('renter'), creates `notification_preferences`, generates 'welcome' notification, and links `referrals` if `referred_by_code` was provided.
   - *New implementation:* Executed atomically inside `authService.register()` in a Prisma transaction (`$transaction`).

2. **`generate_referral_code()`**:
   - *Previous:* Postgres function looping on MD5 random UUID for 8 unique uppercase characters.
   - *New implementation:* Crypto-random 8-character uppercase string generator in `packages/shared`, verified for uniqueness in `authService`.

3. **`notify_room_status_change()` on `rooms` update**:
   - *Previous:* Postgres trigger inserted notification into `notifications` when `status` transitioned to 'approved' or 'rejected'.
   - *New implementation:* Handled in `roomService` and `adminService` upon status update, dispatching both the DB notification record and real-time Socket.IO event `notification:new` to the owner.

4. **`handle_referral_conversion()` on `profiles` status update**:
   - *Previous:* Postgres trigger fired when a profile was updated to `approved`. Looked up pending `referrals`, marked them `converted`, granted 7 days of `boost_credit_days` to both referrer and referee, and inserted notifications.
   - *New implementation:* Handled in `adminService.setUserStatus()` in a transaction: updates profile, converts referral row, awards credits, records audit log, and notifies both parties via in-app & socket.

### 3.2 Row Level Security (RLS) to Middleware & Services

| Table | Previous Supabase RLS | New API Middleware & Service Authorization |
| :--- | :--- | :--- |
| `profiles` | Users can view/update own; Admin can view/update all. | `authenticate`, `requireOwnershipOrAdmin('id')` |
| `user_roles` | Users view own; Admin manages all. | Only accessible to Admin routes or attached to authenticated session `req.user.roles`. |
| `rooms` | Public views approved+available; Owner CRUDs own; Admin CRUDs all. | Public `GET /rooms` filtered by `status: 'approved', is_available: true, deleted_at: null`. Landlord mutations protected by `authenticate`, `requireRole('owner', 'admin')`, `requireApproved`, and resource ownership check. |
| `room_images` | Public views images of approved rooms; Owner manages own. | Managed via room routes; verified against room owner ID. |
| `favorites` | Approved users view/add/delete own. | `authenticate`, `requireApproved`, filter queries by `req.user.id`. |
| `referrals` & `rewards` | User views own; Admin views all. | `authenticate`, queries scoped to `req.user.id`; Admin routes require `requireRole('admin')`. |
| `notifications` & `prefs` | User views/updates/deletes own. | `authenticate`, queries strictly scoped to `req.user.id`. |
| `conversations` & `messages` | Only participants (renter or owner) can read/write. | `authenticate`, service verifies `req.user.id === renter_id || req.user.id === owner_id`. |
| `viewing_requests` | Only requester or room owner can view/update. | `authenticate`, verified in service layer against `user_id` and `room.owner_id`. |
| `reports` | Authenticated users can insert; only Admins can view/update. | Creation requires `authenticate`; list/action requires `requireRole('admin')`. |

---

## 4. Telegram Integration Architecture

### Previous Edge Function (`post-room-to-telegram`)
- Invoked via Lovable connector gateway (`https://connector-gateway.lovable.dev/telegram`) with Lovable and Telegram API keys.
- Directly invoked by frontend clients upon room approval (vulnerable to network glitches or dropped calls).
- Constructed HTML caption and called Telegram methods: `sendMediaGroup` (if >1 image) + follow-up message with inline keyboard, `sendPhoto` (if 1 image), or `sendMessage` (if 0 images).

### New Architecture
1. **Direct Telegram Bot API:** Node.js background worker connects directly to `https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/`.
2. **Background Queue (BullMQ + Redis):**
   - When an admin approves a room via `PATCH /api/v1/admin/rooms/:id/status`, a job `telegram-post` is added to the queue.
   - Worker processes the job with retries and exponential backoff (e.g. 5 attempts, backoff delay).
   - Results, attempt counts, Telegram message IDs, and errors are recorded in the new table `telegram_posts`.
3. **Post Editing / Deletion Lifecycle:**
   - If a listing is updated, marked rented, or rejected after being posted, the worker updates or deletes the Telegram message.
4. **Admin Retries:**
   - Admins can trigger `POST /api/v1/admin/rooms/:id/telegram-repost` and view the error status from `telegram_posts`.

---

## 5. Storage Architecture (Supabase Storage to S3/MinIO)

- Storage provider abstraction: `IStorageService` implemented with `@aws-sdk/client-s3`.
- Local development: MinIO container in `docker-compose.yml`.
- Production: AWS S3, Cloudflare R2, or MinIO.
- Pipeline with `sharp`:
  1. Validate MIME type (`image/jpeg`, `image/png`, `image/webp`) and size (max 10MB).
  2. Strip EXIF & GPS metadata for privacy.
  3. Generate standard WebP formats: full display size (max 1600px width/height) and thumbnail (400px).
  4. Upload to bucket with signed URL or public CDN access.

---

## 6. Monorepo Structure & Migration Plan

```
yegnabet/
├── apps/
│   ├── api/                  # Express + TypeScript + Prisma + BullMQ + Socket.IO
│   │   ├── src/
│   │   │   ├── config/       # Env validation with Zod
│   │   │   ├── middleware/   # Auth, roles, rate-limit, error handler, audit log
│   │   │   ├── routes/       # Express routes (v1)
│   │   │   ├── controllers/  # Request validation & response formatting
│   │   │   ├── services/     # Core business logic (no raw req/res)
│   │   │   ├── repositories/ # Prisma data layer
│   │   │   ├── jobs/         # BullMQ workers (Telegram, reminders, emails)
│   │   │   ├── realtime/     # Socket.IO handlers
│   │   │   └── storage/      # S3 / MinIO storage adapter with Sharp
│   │   ├── prisma/
│   │   │   ├── schema.prisma # Schema with PostGIS & pg_trgm
│   │   │   ├── migrations/
│   │   │   └── seed.ts       # Seed script (admin user, sample rooms, facilities)
│   │   └── tests/            # Supertest + Vitest tests
│   ├── web/                  # Vite + React 18 + Tailwind + shadcn/ui
│   │   ├── src/
│   │   │   ├── lib/api.ts    # Axios client with auto-refresh interceptor
│   │   │   ├── hooks/        # Migrated useAuth, useNotifications (Socket.IO)
│   │   │   └── pages/        # All existing pages preserved
│   └── mobile/               # Expo + React Native
│       ├── src/
│       │   ├── lib/api.ts    # Axios client with Expo SecureStore
│       │   ├── context/      # Migrated AuthContext
│       │   └── screens/      # All mobile screens preserved & upgraded
├── packages/
│   ├── shared/               # Shared Zod schemas, DTOs, enums, constants
│   └── i18n/                 # Shared locale JSONs (en, am, om, ti, sid)
├── docker-compose.yml        # postgres (with postgis), redis, minio, api, web
└── README.md
```

---

## 7. Phase Breakdown & Execution Sequence

1. **Phase 1: Audit (Current)**
   - Complete codebase audit and mapping of every Supabase call, RLS policy, trigger, and storage usage.
   - Produce `MIGRATION_PLAN.md` and `docs/DECISIONS.md`.
2. **Phase 2: Foundation**
   - Initialize pnpm monorepo structure (`apps/`, `packages/`).
   - Create `packages/shared` (Zod schemas, DTOs, enums) and `packages/i18n` (locales).
   - Configure `docker-compose.yml` (Postgres 16 + PostGIS, Redis 7, MinIO).
   - Set up Prisma schema, migrations, seed script, and verify DB connectivity.
3. **Phase 3: API Core**
   - Implement Auth module (Argon2id, JWT access + rotating refresh tokens, rate limits, reuse detection).
   - Implement RBAC & Approval middleware (`authenticate`, `requireRole`, `requireApproved`, `requireOwnership`).
   - Implement Rooms, Images (with Sharp processing), Favorites, and Admin Moderation.
   - Write integration tests (Supertest + Vitest) targeting ≥70% coverage.
4. **Phase 4: Async & Realtime**
   - Set up Socket.IO server with JWT handshake and user rooms (`notification:new`, `message:new`, `viewing:updated`).
   - Set up BullMQ queue worker with Telegram Bot API integration and `telegram_posts` tracking.
5. **Phase 5: Remaining Modules**
   - Implement In-App Messaging (conversations + messages + unread tracking).
   - Implement Viewing Requests (tours) & Reports moderation.
   - Implement Boosts, Referrals, and Reward credits.
6. **Phase 6: Web Migration**
   - Remove `@supabase/supabase-js`, `integrations/supabase/*`.
   - Implement `apps/web/src/lib/api.ts` with axios token refresh interceptor.
   - Rewrite `useAuth`, `useNotifications`, and TanStack Query hooks.
   - Integrate Socket.IO client and react-helmet-async for SEO.
7. **Phase 7: Mobile Migration**
   - Remove `@supabase/supabase-js` from mobile app.
   - Configure `api.ts` with `expo-secure-store`.
   - Update all screens to use the new API client.
   - Wire up Expo push notifications and deep linking (`yegnabet://`).
8. **Phase 8: Data Migration Script**
   - Create one-off script to migrate existing Supabase data into the new DB and enqueue password reset tokens.
9. **Phase 9: Key Feature Hardening & Improvements**
   - Security hardening, Phone verification (SMS OTP abstraction), Advanced search (`pg_trgm` + PostGIS "near me"), Chapa/Telebirr payment integration for boosts, Listing duplicate detection.
10. **Phase 10: Infrastructure, CI & Documentation**
    - Production Dockerfiles, GitHub Actions CI workflow, rewritten README with architecture diagram.

