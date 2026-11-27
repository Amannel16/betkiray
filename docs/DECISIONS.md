# Architecture & Product Decisions (ADR)

## Decision Log

### ADR 001: Monorepo Architecture with pnpm Workspaces
- **Context:** The project requires a shared TypeScript codebase containing the Web app (`react-vite`), Mobile app (`expo`), API server (`node-express`), and shared libraries for schemas, types, and translations.
- **Decision:** Use pnpm workspaces with structure:
  - `apps/api` (Node.js 20 + Express + TypeScript + Prisma)
  - `apps/web` (React 18 + Vite + Tailwind + shadcn/ui)
  - `apps/mobile` (Expo React Native)
  - `packages/shared` (Zod schemas, types, enums, constants)
  - `packages/i18n` (Shared locale JSON dictionaries)
- **Status:** Accepted.

### ADR 002: Backend Framework & Database Layer
- **Context:** We need a robust, typed REST API that replaces Supabase Auth, Postgres tables, RLS policies, and database triggers.
- **Decision:**
  - Runtime: Node.js 20 with Express (clean layered architecture: routes → controllers → services → repositories).
  - ORM: Prisma ORM with PostgreSQL 16 (extensions: `postgis` for geo queries and `pg_trgm` for fuzzy search).
  - Business logic & authorization: strictly inside middleware and services, not inside controllers or database triggers.
- **Status:** Accepted.

### ADR 003: Authentication & Security Strategy
- **Context:** Replaces Supabase Auth while enhancing security and fraud prevention.
- **Decision:**
  - Password Hashing: Argon2id.
  - Access Tokens: Short-lived JWT (15 minutes).
  - Refresh Tokens: Rotating random opaque token stored hashed in DB (30 days validity). Web uses httpOnly Secure SameSite cookie; mobile uses `expo-secure-store`.
  - Token Family Reuse Detection: If an old or reused refresh token is presented, revoke all refresh tokens in that family.
  - Rate Limiting: `express-rate-limit` with Redis store on `/api/v1/auth/*`.
  - Account Approval: Newly registered accounts default to `pending` status. Login returns user status so clients show the "awaiting approval" state.
- **Status:** Accepted.

### ADR 004: Telegram Integration via BullMQ
- **Context:** Previously ran in a Deno Edge Function using a Lovable gateway connector and triggered directly from client-side code.
- **Decision:**
  - Replace the Lovable gateway with direct calls to Telegram's official Bot API (`https://api.telegram.org/bot<TOKEN>/`).
  - Decouple from client requests: When a listing is approved by an admin, the backend enqueues a `telegram-post` job into BullMQ (backed by Redis).
  - Store post states in a new table `telegram_posts` (tracking room ID, message IDs, attempts, status, errors).
  - Handle editing and deletion of Telegram posts if a listing is edited, marked as rented, or rejected after approval.
  - Provide an admin retry endpoint (`POST /api/v1/admin/rooms/:id/telegram-repost`).
- **Status:** Accepted.

### ADR 005: Realtime & WebSockets
- **Context:** Replaces Supabase Realtime subscriptions for notifications, messages, and viewing requests.
- **Decision:**
  - Use Socket.IO with a Redis adapter for cross-instance scaling.
  - Authenticate Socket connections during handshake using the JWT access token.
  - Users join their own private user room (`user:<id>`) and conversation rooms (`conversation:<id>`).
- **Status:** Accepted.

### ADR 006: File Storage Pipeline
- **Context:** Replaces Supabase Storage bucket `room-images`.
- **Decision:**
  - Storage provider abstraction (`IStorageService`) backed by `@aws-sdk/client-s3`.
  - Local environment uses MinIO container; production can use AWS S3, Cloudflare R2, or MinIO.
  - Process all uploaded images with `sharp` to strip EXIF/GPS metadata, enforce size bounds, convert to WebP, and generate thumbnails.
- **Status:** Accepted.

