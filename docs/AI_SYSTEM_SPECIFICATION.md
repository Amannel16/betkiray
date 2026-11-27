# YegnaBet (የኛ ቤት) — Complete AI System Specification & Architecture Manual

> **Purpose of this Document:**  
> This document provides an exhaustive, unambiguous, and fully self-contained architectural reference for the YegnaBet project. It is specifically structured for ingestion by autonomous AI coding assistants, code generation agents, and senior systems engineers to understand the codebase, contracts, data models, workflows, security boundaries, and runtime execution requirements without ambiguity.

---

## 1. Project Overview & Business Domain

### 1.1 Product Identity
**YegnaBet (የኛ ቤት)** is a production-grade room-rental and accommodation marketplace tailored specifically for Ethiopia. It facilitates direct connections between room/home owners (landlords) and renters, with centralized platform governance by system administrators.

### 1.2 Core Target Personas
1. **Renter (ተከራይ):** Discovers listings, filters by price/city/amenities, views property photos, favorites properties, schedules viewing tours, initiates in-app messaging with owners, and submits listing moderation reports.
2. **Owner / Landlord (አከራይ):** Creates and manages listings (pending admin review), uploads property images (auto-converted to WebP with EXIF stripping), schedules viewing tours, communicates with renters, and purchases listing boosts via Ethiopian payment gateways (Telebirr, Chapa) or referral credits.
3. **Administrator (አስተዳዳሪ):** Reviews and approves/rejects new user signups, reviews and approves/rejects room listings, inspects duplicate listing warnings, views platform financial/referral metrics, moderates listing abuse reports, and initiates Telegram broadcast posts.

### 1.3 Localization & Regional Constraints
- **Languages (5 Supported):**
  - `en` (English)
  - `am` (አማርኛ - Amharic)
  - `om` (Afaan Oromoo)
  - `ti` (ትግርኛ - Tigrinya)
  - `sid` (Sidaamu Afoo)
- **Currency:** Ethiopian Birr (`ETB` / `ብር`).
- **Primary Design Color:** Terracotta `#D9663D` with muted sand `#FFF9F5` backgrounds.
- **Phone Number Standard:** Ethiopian mobile numbering format (`+251 9...` or `+251 7...`, `09...`, `07...`).

---

## 2. Monorepo Structure & Workspace Layout

The repository is organized as an npm/pnpm workspace monorepo:

```
RoomMeetFinder/
├── apps/
│   ├── api/                     # Node.js 20+ Express REST API & Background Workers
│   │   ├── prisma/              # Prisma schema, migrations, and seed script
│   │   ├── scripts/             # Data migration engine (migrateFromSupabase.ts)
│   │   ├── src/
│   │   │   ├── config/          # Zod env validation & Pino logger
│   │   │   ├── controllers/     # HTTP route handlers (strictly no business logic)
│   │   │   ├── db/              # Prisma client singleton
│   │   │   ├── errors/          # AppError & standardized ErrorCodes
│   │   │   ├── jobs/            # BullMQ queues & workers (Telegram integration)
│   │   │   ├── middleware/      # Auth, RBAC, approval gates, rate limiters, upload
│   │   │   ├── realtime/        # Socket.IO gateway with JWT handshake
│   │   │   ├── repositories/    # Prisma query abstraction layer
│   │   │   ├── routes/          # Express v1 routes (/api/v1/*)
│   │   │   ├── services/        # Core domain services & business rules
│   │   │   └── server.ts        # Server bootstrap & graceful shutdown
│   │   └── tests/               # Node test runner suite (63 integration tests)
│   ├── web/                     # React 18 + Vite Web Application
│   │   ├── src/
│   │   │   ├── components/      # UI components (shadcn/ui + custom components)
│   │   │   ├── context/         # AuthContext
│   │   │   ├── hooks/           # useAuth, useFavorites, useNotifications
│   │   │   ├── lib/             # api.ts (fetch client with auto-refresh), realtime.ts, seo.ts
│   │   │   └── pages/           # Page views (Rooms, RoomDetail, Admin, Owner, Profile)
│   │   └── public/              # Static assets, sitemap.xml, robots.txt
│   └── mobile/                  # React Native / Expo Mobile Application
│       ├── src/
│       │   ├── components/      # Native UI cards, modals, loading skeletons
│       │   ├── context/         # Native AuthContext
│       │   ├── lib/             # api.ts (Expo SecureStore fetch client), rooms.ts, uploads.ts
│       │   ├── navigation/      # AppTabs, RootNavigator, deep linking
│       │   ├── screens/         # Main, Owner, Admin, Auth screens
│       │   └── theme/           # Colors and typography
│       └── app.json             # Expo project configuration & linking schemes
├── packages/
│   ├── shared/                  # Common TypeScript contracts (compiled ESM)
│   │   └── src/
│   │       ├── constants/       # Facilities list, default image fallbacks
│   │       ├── dtos/            # Zod validation schemas & inferred TypeScript types
│   │       ├── enums/           # AppRole, ApprovalStatus, ViewingStatus, ReportStatus
│   │       └── utils/           # Cross-platform crypto & referral helpers
│   └── i18n/                    # Shared localization dictionaries (compiled ESM)
│       └── src/locales/         # en, am, om, ti, sid JSON files
├── docker-compose.yml           # PostgreSQL 16 (PostGIS), Redis 7, MinIO S3
├── MIGRATION_PLAN.md            # Historic migration strategy from Lovable/Supabase
└── README.md                    # Operational quickstart guide
```

---

## 3. Database Architecture (PostgreSQL 16 & Prisma ORM)

The relational schema is maintained in `apps/api/prisma/schema.prisma`.

### 3.1 Enums
- **`app_role`**: `admin`, `owner`, `renter` (Resolved priority: `admin` > `owner` > `renter`).
- **`approval_status`**: `pending`, `approved`, `rejected`.
- **`viewing_status`**: `pending`, `accepted`, `rejected`, `rescheduled`, `completed`, `cancelled`.
- **`report_status`**: `pending`, `reviewed`, `dismissed`, `actioned`.
- **`notification_type`**: `listing_approved`, `listing_rejected`, `referral_success`, `reward_earned`, `welcome`, `new_message`, `price_drop`, `saved_search_match`, `boost_expiring`, `viewing_request`, `viewing_status`.
- **`reward_type`**: `boost_credit_days`, `top_contributor_badge`.
- **`telegram_post_status`**: `pending`, `posted`, `failed`, `updated`, `deleted`.

### 3.2 Key Models & Entity Relationships
1. **`User` (`profiles` table)**:
   - Primary Key: `id` (`UUID`).
   - Fields: `email` (unique), `passwordHash` (Argon2id), `name`, `phone`, `phoneVerified`, `avatarUrl`, `status` (`pending` default), `referralCode` (unique), `referredById`, `pushToken`, `deletedAt` (soft-delete).
   - Relations: `roles`, `rooms`, `favorites`, `conversations`, `viewingRequests`, `reports`, `refreshTokens`, `passwordResetTokens`, `auditLogs`.
2. **`UserRole` (`user_roles` table)**:
   - Composite unique index on `[userId, role]`.
3. **`Room` (`rooms` table)**:
   - Fields: `title`, `description`, `shortDescription`, `size` (m²), `roomsCount`, `bathrooms`, `price` (Decimal), `city`, `area`, `facilities` (`text[]`), `isAvailable` (boolean), `ownerId`, `status`, `isFeatured` (boolean), `boostExpiresAt` (DateTime), `isDuplicateLikely` (boolean), `duplicateOfId` (UUID), `latitude`, `longitude`, `deletedAt`.
   - Indexes: Multi-column composite index on `[status, isAvailable, isFeatured(desc), createdAt(desc)]`, plus indexes on `city`, `price`, `ownerId`.
4. **`RoomImage` (`room_images` table)**:
   - Fields: `roomId`, `url`, `thumbnailUrl`, `description`, `displayOrder`.
5. **`PhoneVerification` (`phone_verifications` table)**:
   - Fields: `phone` (unique), `otpHash` (SHA-256), `attempts` (lockout at 5), `expiresAt` (10-minute expiry).
6. **`Payment` (`payments` table)**:
   - Fields: `userId`, `roomId`, `provider` (`chapa` | `telebirr` | `mock`), `transactionId` (unique), `amount` (Decimal), `currency` (ETB), `status` (`pending` | `completed` | `failed`), `idempotencyKey`, `metadata` (JSON).
7. **`RefreshToken` (`refresh_tokens` table)**:
   - Fields: `userId`, `tokenHash` (SHA-256), `family` (UUID for replay detection), `isRevoked`, `expiresAt`.
8. **`PasswordResetToken` (`password_reset_tokens` table)**:
   - Fields: `userId`, `tokenHash` (SHA-256), `isUsed`, `expiresAt`.
9. **`TelegramPost` (`telegram_posts` table)**:
   - Fields: `roomId`, `channelId`, `messageIds` (`int[]`), `status`, `attempts`, `lastError`.
10. **`Conversation` & `Message`**:
    - In-app threaded messaging between renter and owner. Composite unique constraint on `[roomId, renterId, ownerId]`.
11. **`ViewingRequest`**:
    - Tour scheduling with requested date, time, status, and messaging.
12. **`Report`**:
    - User listing flags for fraud or inaccuracies reviewed by administrators.

---

## 4. Backend System Architecture (`apps/api`)

### 4.1 Request Processing Pipeline
```mermaid
flowchart LR
    Client([Web / Mobile Client]) --> Helmet[Helmet & CORS]
    Helmet --> RateLimiter[Rate Limiter + Redis]
    RateLimiter --> ZodValidate[Zod Validation Middleware]
    ZodValidate --> AuthMW[authenticate / requireRole / requireApproved]
    AuthMW --> Controller[Controller Mapping]
    Controller --> Service[Domain Service Layer]
    Service --> DuplicateCheck[Duplicate Detector]
    Service --> Repo[Prisma Repository]
    Repo --> Postgres[(PostgreSQL 16)]
    Service --> SocketIO[Socket.IO Gateway]
    Service --> BullMQ[BullMQ Queue]
    BullMQ --> TelegramWorker[Telegram Bot Worker]
```

### 4.2 Authentication & Security Subsystem
- **Argon2id Hashing:** Standard parameters via `argon2` module with memory cost protection.
- **Token Dual Architecture:**
  - **Access Token:** Short-lived JWT (15 minutes expiration). Contains `userId`, `roles`, `status`.
  - **Refresh Token:** Long-lived rotating opaque token (30 days expiration). Saved as SHA-256 hash in DB with a `family` identifier.
  - **Token Family Reuse Detection (Anti-Replay):** If an expired or already-revoked refresh token is submitted, the system flags a replay attack and revokes the **entire token family**, forcing all sessions for that lineage to terminate.
- **Account Moderation Gate:** All new signups enter `status: pending`. Login returns the user profile with `status`. The `requireApproved` middleware blocks pending non-admin users from creating rooms, booking viewings, or sending messages until an administrator marks them `approved`.
- **PII Privacy Enforcement:** In `roomService.getRoomById`, owner phone and email are dynamically scrubbed and set to `null` if the requesting user is unauthenticated or unapproved. Only approved authenticated users can view landlord contact details.

### 4.3 Realtime Subsystem (Socket.IO)
- Socket server initializes in `src/realtime/socket.ts` attached to the main HTTP server.
- **Handshake Authentication:** The Socket.IO connection requires a JWT access token in `socket.handshake.auth.token`.
- **User Rooms:** Upon successful authentication, the socket joins `user:${userId}`.
- **Event Contracts:**
  - `notification:new`: Dispatched when notifications, approvals, or rewards occur.
  - `message:new`: Dispatched to participants when a conversation message is sent.
  - `viewing:updated`: Dispatched when a tour request status changes.

### 4.4 Telegram Integration Subsystem
- **Channel Target:** Defaults to `@hibret_tech`.
- **Trigger:** Automated background job triggered whenever a room listing is approved by an administrator (`ApprovalStatus.approved`).
- **Formatting Engine (`telegramService.ts`):** Standardized HTML template containing listing title, area, price in ETB, size, bedroom count, amenities hashtags, and landlord contact info.
- **Media Delivery:**
  - 0 images: `sendMessage` with HTML caption and inline keyboard buttons ("🔎 View Details", "📞 Call Landlord").
  - 1 image: `sendPhoto` with photo URL, HTML caption, and inline buttons.
  - 2–10 images: `sendMediaGroup` (photo album), followed by an inline keyboard action message.
- **Post Lifecycle Sync:** If an approved listing is edited, rejected, or deleted, `deleteRoomPost` automatically deletes the Telegram message from the channel using stored message IDs.
- **Queue & Worker (`telegramQueue.ts` / `telegramWorker.ts`):** Powered by BullMQ with exponential backoff (retries: 5). If Redis is offline, it safely falls back to direct async execution.

### 4.5 Feature Hardening Modules (Phase 9)
1. **SMS OTP Phone Verification (`phoneVerificationService.ts`):**
   - Normalizes Ethiopian mobile numbers (`09...`, `07...`, `251...`) into canonical E.164 (`+2519...`).
   - Generates 6-digit cryptographic OTPs with SHA-256 storage, 10-minute expiry, and 60-second request rate limits.
   - Provider abstraction: `MockSmsProvider` (dev/testing), `AfricasTalkingSmsProvider` (Ethio Telecom gateway), `TwilioSmsProvider`.
   - On successful verification, marks `User.phoneVerified = true`.
2. **Duplicate Listing Detection Engine (`duplicateDetectionService.ts`):**
   - Uses character 3-gram Dice-Sorensen coefficient and word Jaccard similarity.
   - Weighted scoring matrix: Title similarity (35%), Area match (20%), Price proximity within 5% (25%), Room count match (10%), Bath count match (10%).
   - If composite similarity $\ge 75\%$, marks candidate room `isDuplicateLikely: true` and records `duplicateOfId`.
3. **Payment Gateway Integration (`paymentService.ts`):**
   - Supports Ethiopian payment providers: **Chapa** (webhooks with HMAC-SHA256 signature verification) and **Telebirr**.
   - Calculates boost fees at 50 ETB/day.
   - On webhook confirmation, updates `Payment.status = completed`, activates `Room.isFeatured = true`, extends `Room.boostExpiresAt`, and notifies the owner.
4. **Advanced Search & Geo Queries (`roomRepository.ts`):**
   - Tokenized multi-word search with `AND` matching across title, area, city, and description.
   - Bounding-box search (`swLat`, `swLng`, `neLat`, `neLng`) and radial "near me" search (`lat`, `lng`, `radiusKm`) using spherical law of cosines.

---

## 5. Frontend & Mobile Architectures

### 5.1 Web Application (`apps/web`)
- **Stack:** React 18, Vite 5, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query v5, i18next, react-helmet-async.
- **API Client (`src/lib/api.ts`):**
  - Native `fetch` wrapper with base URL `/api/v1`.
  - Attaches `Authorization: Bearer <accessToken>`.
  - Mutex-locked single-flight token refresh on `401 Unauthorized`. Queues parallel requests while refresh executes to eliminate race conditions.
- **Cursor Pagination:** Room lists use `useInfiniteQuery` querying `GET /api/v1/rooms?cursor=...&limit=24`.
- **Optimistic UI:** Favorite toggles update the local TanStack cache instantly with automatic rollback on server error.
- **SEO & Sharing:** Built with `react-helmet-async` for per-room dynamic OpenGraph title, description, and preview cards. Public `sitemap.xml` and `robots.txt` included.

### 5.2 Mobile Application (`apps/mobile`)
- **Stack:** React Native 0.81+, Expo SDK 54, React Navigation 6 (NativeStack + BottomTabs), TanStack Query v5.
- **Secure Token Storage:** Auth access and refresh tokens are stored in hardware-backed `expo-secure-store`.
- **Dynamic Host Resolution (`src/lib/api.ts`):**
  - Android Emulator: Automatically targets `http://10.0.2.2:5000/api/v1`.
  - iOS Simulator / Real Device: Targets `http://localhost:5000/api/v1` or LAN IP configured in `app.json`.
- **Deep Linking:** Configured in `app.json` and `App.tsx` handling `yegnabet://rooms/:id` and `https://yegnabet.com/rooms/:id`.
- **Multipart Photo Uploads:** `uploadRoomImages` uploads assets using React Native `{ uri, name, type }` FormData directly to `/api/v1/rooms/:id/images`.

---

## 6. Complete REST API Reference (`/api/v1`)

| Method | Endpoint | Auth Required | Roles / Gate | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | No | Public | Register user (status initialized to `pending`) |
| `POST` | `/auth/login` | No | Public | Authenticate with email/password; returns tokens & status |
| `POST` | `/auth/refresh` | No | Public | Rotate refresh token family; returns new token pair |
| `POST` | `/auth/logout` | No | Public | Revoke single refresh token |
| `POST` | `/auth/logout-all` | Yes | Any | Revoke all active sessions for authenticated user |
| `GET` | `/auth/me` | Yes | Any | Return authenticated user identity, roles, and status |
| `POST` | `/auth/forgot-password` | No | Public | Generate 1-hour password reset token |
| `POST` | `/auth/reset-password` | No | Public | Set new password using reset token |
| `POST` | `/auth/change-password` | Yes | Any | Update password verifying existing password |
| `POST` | `/auth/phone/send-otp` | Yes | Any | Dispatch 6-digit SMS verification code to phone |
| `POST` | `/auth/phone/verify-otp` | Yes | Any | Verify 6-digit code and mark phone verified |
| `GET` | `/users/me` | Yes | Any | Fetch profile, referral codes, and boost balances |
| `PATCH` | `/users/me` | Yes | Any | Update user name, phone, or avatar |
| `POST` | `/users/me/push-token` | Yes | Any | Register Expo push notification token |
| `GET` | `/rooms` | No | Public | Cursor-paginated listing search with filters and geo bbox |
| `GET` | `/rooms/:id` | Optional | Public (Masked) | Room detail (owner PII masked for unapproved users) |
| `POST` | `/rooms` | Yes | Owner / Admin | Create new room listing (status: `pending`) |
| `PATCH` | `/rooms/:id` | Yes | Owner (Resource) | Update existing listing details |
| `DELETE` | `/rooms/:id` | Yes | Owner (Resource) | Soft-delete listing (`deletedAt = now()`) |
| `PATCH` | `/rooms/:id/availability` | Yes | Owner (Resource) | Toggle listing availability ("Mark as Rented") |
| `POST` | `/rooms/:id/images` | Yes | Owner (Resource) | Upload images (Sharp EXIF stripping & WebP conversion) |
| `DELETE` | `/rooms/:id/images/:imgId`| Yes | Owner (Resource) | Delete property image |
| `GET` | `/favorites/ids` | Yes | Approved | List favorited room IDs for active user |
| `POST` | `/favorites/:id` | Yes | Approved | Add property to user favorites |
| `DELETE` | `/favorites/:id` | Yes | Approved | Remove property from user favorites |
| `GET` | `/conversations` | Yes | Approved | List conversations for user |
| `POST` | `/conversations` | Yes | Approved | Get or create conversation thread between renter & owner |
| `GET` | `/conversations/:id/messages`| Yes| Participant | List message history for conversation |
| `POST` | `/conversations/:id/messages`| Yes| Participant | Send message in conversation (triggers Socket.IO) |
| `GET` | `/viewing-requests` | Yes | Approved | List viewing tours for renter or landlord |
| `POST` | `/viewing-requests` | Yes | Approved | Schedule viewing tour request |
| `PATCH` | `/viewing-requests/:id/status`| Yes| Owner (Resource)| Accept, reject, or reschedule viewing tour |
| `POST` | `/reports` | Yes | Approved | Report listing for fraud or violations |
| `POST` | `/boosts/apply-credit` | Yes | Owner / Approved | Consume referral boost credit to promote listing |
| `POST` | `/payments/boost/checkout` | Yes | Owner / Approved | Initialize Chapa / Telebirr boost checkout |
| `POST` | `/payments/webhook/:provider`| No| Webhook Secret | Gateway payment notification & boost activation |
| `GET` | `/payments/my-transactions`| Yes | Approved | List user's payment transaction history |
| `GET` | `/admin/stats` | Yes | Admin Only | Platform metrics: users, rooms, referrals, revenues |
| `GET` | `/admin/users` | Yes | Admin Only | List all users with approval filtering |
| `PATCH` | `/admin/users/:id/status` | Yes | Admin Only | Approve or reject user account (triggers referral reward)|
| `GET` | `/admin/rooms` | Yes | Admin Only | List all rooms across all statuses |
| `PATCH` | `/admin/rooms/:id/status` | Yes | Admin Only | Approve/reject listing (approvals trigger Telegram post)|
| `POST` | `/admin/rooms/:id/telegram/repost`| Yes| Admin Only | Force repost listing to Telegram channel |
| `GET` | `/admin/reports` | Yes | Admin Only | List moderation abuse reports |
| `PATCH` | `/admin/reports/:id` | Yes | Admin Only | Resolve or dismiss abuse report |

---

## 7. Migration Engine (`apps/api/scripts/migrateFromSupabase.ts`)

A standalone, one-off ETL migration engine was built to migrate legacy Supabase/Lovable databases into the new PostgreSQL schema:

```bash
# Preview migration safely without DB writes
npm --workspace=@yegnabet/api run migrate:supabase -- --dry-run

# Run live migration against Supabase URL and Service Role Key
npm --workspace=@yegnabet/api run migrate:supabase

# Export Supabase data to offline JSON archive
npm --workspace=@yegnabet/api run migrate:supabase -- --export-only scripts/dump.json

# Import into PostgreSQL from offline JSON archive
npm --workspace=@yegnabet/api run migrate:supabase -- --file scripts/dump.json
```

### Password Resets for Migrated Users
Because Supabase password hashes cannot be decoded or directly converted into argon2id hashes, all migrated user accounts are initialized with an unguessable locked password hash and assigned a secure 30-day password reset token in the `password_reset_tokens` table. Migrated users can immediately set a new password via the `/reset-password` screen or API endpoint.

---

## 8. Development & Verification Commands

```bash
# 1. Install all dependencies across monorepo
npm install

# 2. Database migrations & seed
npm --workspace=@yegnabet/api run prisma:migrate
npm --workspace=@yegnabet/api run prisma:seed

# 3. Run all backend unit & integration tests (63 tests)
npm test

# 4. Typecheck all applications
npx tsc --noEmit --project apps/api/tsconfig.json
npx tsc --noEmit --project apps/mobile/tsconfig.json

# 5. Build production web frontend
npm --workspace=@yegnabet/web run build

# 6. Start API server in dev mode
npm --workspace=@yegnabet/api run dev

# 7. Start Web frontend in dev mode
npm --workspace=@yegnabet/web run dev

# 8. Start Mobile Expo development server
npm --workspace=@yegnabet/mobile run start
```

