# Betkiray (ቤትኪራይ)

> **Ethiopian Room-Rental, Accommodation & Roommate Marketplace**  
> Direct connections between landlords, renters, and roommates across Ethiopia with multi-lingual support, real-time messaging, viewing tour scheduling, automated Telegram channel broadcasting, and integrated payment gateways.

[![CI](https://github.com/yegnabet/yegnabet/actions/workflows/ci.yml/badge.svg)](https://github.com/yegnabet/yegnabet/actions/workflows/ci.yml)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8%2B-blue.svg)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%20%2B%20PostGIS-blue.svg)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22-1B222D.svg)](https://www.prisma.io/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB.svg)](https://react.dev/)
[![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020.svg)](https://expo.dev/)

---

## 1. System Architecture

```mermaid
flowchart TD
    subgraph Clients["Clients"]
        Web["Web Frontend\n(React 18 + Vite + Tailwind + shadcn/ui)"]
        Mobile["Mobile App\n(React Native / Expo SDK 54)"]
    end

    subgraph Gateway["Edge & Ingress"]
        Nginx["Reverse Proxy / Nginx\n(Port 8080)"]
    end

    subgraph Backend["apps/api (Node.js 20 + Express)"]
        Routes["Versioned Routes\n(/api/v1/*)"]
        Auth["Argon2id + Dual JWT\n(Rotating Family Tokens)"]
        Services["Domain Services Layer\n(Rooms, Viewings, Chats, Payments)"]
        DuplicateDetector["Duplicate Listing Engine\n(3-Gram + Jaccard Similarity)"]
        SocketIO["Socket.IO Gateway\n(JWT Handshake)"]
        SharpPipe["Sharp Image Pipeline\n(WebP, EXIF Stripping, Thumbnails)"]
        TelegramQueue["BullMQ Telegram Worker\n(@hibret_tech Channel)"]
    end

    subgraph Data["Infrastructure & Persistence"]
        Postgres[("PostgreSQL 16 + PostGIS\n(Prisma ORM)")]
        Redis[("Redis 7\n(BullMQ & Socket.IO Adapter)")]
        MinIO[("MinIO / S3 Bucket\n(room-images)")]
    end

    Web --> Nginx
    Nginx --> Routes
    Mobile --> Routes
    Web -.-> SocketIO
    Mobile -.-> SocketIO

    Routes --> Auth
    Auth --> Services
    Services --> DuplicateDetector
    Services --> Postgres
    Services --> SharpPipe --> MinIO
    Services --> SocketIO
    Services --> TelegramQueue --> Redis
```

---

## 2. Monorepo Structure

```
RoomMeetFinder/
├── apps/
│   ├── api/                     # Node.js 20+ Express REST API & Background Workers
│   │   ├── prisma/              # Prisma schema, migrations, and seed script
│   │   ├── scripts/             # One-off Supabase ETL migration engine
│   │   ├── src/                 # Controllers, services, repositories, realtime, jobs
│   │   └── tests/               # 63 automated unit & integration tests
│   ├── web/                     # React 18 + Vite Web Application
│   │   ├── src/                 # Pages, hooks, context, shadcn components
│   │   └── public/              # Sitemap.xml, robots.txt, static assets
│   └── mobile/                  # React Native / Expo SDK 54 Mobile Application
│       ├── src/                 # Screens, navigation tabs, auth context
│       └── app.json             # Expo project configuration & deep links
├── packages/
│   ├── shared/                  # Common Zod validation schemas, DTOs, enums
│   └── i18n/                    # Locale JSON dictionaries (en, am, om, ti, sid)
├── docker-compose.yml           # Local full-stack environment
├── .github/workflows/ci.yml     # Automated CI pipeline
└── README.md
```

---

## 3. Features & Highlights

- **5 Ethiopian Languages:** Full UI localization in English (`en`), Amharic (`am`), Afaan Oromoo (`om`), Tigrinya (`ti`), and Sidaamu Afoo (`sid`).
- **Zero Third-Party Cloud Lock-In:** 100% self-hosted PostgreSQL 16 with Prisma ORM, completely replacing Supabase, Lovable Cloud, and Deno Edge Functions.
- **Argon2id Authentication & Rotating Refresh Tokens:** 15-minute JWT access tokens + 30-day rotating refresh tokens with token family reuse revocation (replay protection).
- **Admin Approval Gate:** New users and room listings enter `pending` status. Unapproved users are prevented from creating listings, booking viewings, or viewing landlord contact info.
- **Automated Telegram Broadcasting:** Approved listings automatically broadcast formatted HTML albums to Telegram (`@hibret_tech`), with auto-deletion when listings are updated or removed.
- **SMS OTP Verification:** Provider abstraction supporting African SMS gateways and Ethio Telecom mobile numbers (`+251 9...` / `+251 7...`).
- **Duplicate Listing Detection:** Character 3-gram Dice-Sorensen + word Jaccard hybrid matching flags duplicate listings ($\ge 75\%$ similarity).
- **Listing Boost Payments:** Integrated with Ethiopian payment providers (**Chapa** with HMAC-SHA256 webhooks and **Telebirr**) at 50 ETB/day.
- **Real-Time Communication:** Socket.IO WebSocket gateway for notifications, in-app messaging, and viewing tour updates.
- **Deep Linking:** Mobile app handles `yegnabet://rooms/:id` and `https://yegnabet.com/rooms/:id`.

---

## 4. Quickstart Guide

### Prerequisites
- [Node.js 20+](https://nodejs.org/)
- [Docker & Docker Compose](https://www.docker.com/)
- [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/)

### Option A: Complete Docker Compose Stack

Run the full stack (PostgreSQL, Redis, MinIO S3, API, and Web frontend) with a single command:

```bash
docker compose up -d --build
```

- **Web Frontend:** [http://localhost:8080](http://localhost:8080)
- **REST API:** [http://localhost:4000/api/v1](http://localhost:4000/api/v1)
- **API Healthcheck:** [http://localhost:4000/healthz](http://localhost:4000/healthz)
- **MinIO Console:** [http://localhost:9001](http://localhost:9001) (`minioadmin` / `minioadminpassword`)

---

### Option B: Local Development

1. **Install dependencies across the monorepo:**
   ```bash
   npm install
   ```

2. **Start backing services with Docker:**
   ```bash
   docker compose up -d postgres redis minio createbuckets
   ```

3. **Compile shared packages:**
   ```bash
   npm run build:shared
   npm run build:i18n
   ```

4. **Run database migrations and seed default administrator:**
   ```bash
   npm --workspace=@yegnabet/api run prisma:migrate
   npm --workspace=@yegnabet/api run prisma:seed
   ```
   *Default Admin:* `admin@yegnabet.com` / `Admin@YegnaBet2026!`

5. **Start development servers:**
   ```bash
   # Terminal 1: Backend API (Port 4000)
   npm run dev:api

   # Terminal 2: Web Frontend (Port 5173 / 8080)
   npm run dev:web

   # Terminal 3: Mobile Expo App
   npm run dev:mobile
   ```

---

## 5. Verification & Testing

Run the full test suite across the monorepo:

```bash
# Run all backend unit & integration tests (63 tests)
npm test

# Typecheck API, Mobile, and Web applications
npm run typecheck

# Build web frontend for production
npm --workspace=@yegnabet/web run build
```

---

## 6. One-Off Supabase Data Migration

A migration script is provided to export existing data from Lovable/Supabase and import it into PostgreSQL:

```bash
# 1. Preview migration in dry-run mode (safe, no DB writes)
npm --workspace=@yegnabet/api run migrate:supabase -- --dry-run

# 2. Live migration against Supabase API
npm --workspace=@yegnabet/api run migrate:supabase

# 3. Export data from Supabase to a JSON file
npm --workspace=@yegnabet/api run migrate:supabase -- --export-only scripts/dump.json

# 4. Import into PostgreSQL from local JSON export
npm --workspace=@yegnabet/api run migrate:supabase -- --file scripts/dump.json
```

> **Note on Migrated Passwords:**  
> Because legacy Supabase password hashes cannot be decoded or directly converted into argon2id hashes, all migrated user accounts are initialized with an unguessable locked password hash and assigned a secure 30-day password reset token in the `password_reset_tokens` table. Migrated users can immediately set a new password via the `/reset-password` screen or API endpoint.

---

## 7. Environment Variables Reference

| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | HTTP server port for REST API | `4000` |
| `NODE_ENV` | Environment mode (`development`, `test`, `production`) | `development` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://yegnabet_user:yegnabet_password@localhost:5432/yegnabet?schema=public` |
| `REDIS_URL` | Redis server connection string | `redis://localhost:6379` |
| `JWT_ACCESS_SECRET` | Secret key for 15-minute access JWTs | *(set in .env)* |
| `JWT_REFRESH_SECRET` | Secret key for 30-day refresh JWTs | *(set in .env)* |
| `S3_ENDPOINT` | MinIO or AWS S3 API endpoint | `http://localhost:9000` |
| `S3_BUCKET` | S3 bucket for room images | `room-images` |
| `S3_ACCESS_KEY` | S3 storage access key | `minioadmin` |
| `S3_SECRET_KEY` | S3 storage secret key | `minioadminpassword` |
| `TELEGRAM_BOT_TOKEN` | Telegram Bot API token | *(optional)* |
| `TELEGRAM_CHANNEL_ID`| Target Telegram channel | `@hibret_tech` |
| `CHAPA_SECRET_KEY` | Chapa Payment API secret key | *(optional in sandbox)* |
| `CHAPA_WEBHOOK_SECRET`| Secret for verifying Chapa HMAC webhooks | *(optional in sandbox)* |
| `CORS_ORIGIN` | Allowed CORS origins (comma-separated) | `http://localhost:8080,http://localhost:5173` |

---

## 8. License & Governance

Proprietary — Developed for YegnaBet Ethiopia. All rights reserved.

# betkiray
