# @yegnabet/api

YegnaBet REST API & Background Processing Service for the Ethiopian room-rental marketplace.

## Tech Stack
- **Runtime:** Node.js 20+ (ES Modules) & TypeScript
- **Framework:** Express 4.x
- **Database:** PostgreSQL 16 with Prisma ORM
- **Cache & Queues:** Redis 7 with BullMQ
- **Realtime:** Socket.IO with Redis adapter and JWT handshake
- **Image Processing:** Sharp (EXIF GPS stripping, WebP compression, thumbnail generation)
- **External Notifications:** Telegram Bot API (`@hibret_tech`)

## Directory Architecture
```
apps/api/
├── prisma/
│   ├── schema.prisma         # Prisma data models & enums
│   ├── migrations/           # Versioned SQL migrations
│   └── seed.ts               # Database seed script
├── scripts/
│   ├── migrateFromSupabase.ts # One-off Supabase extraction & migration engine
│   └── supabase_sample_dump.json # Fixture data for offline migration runs
├── src/
│   ├── config/               # Environment variables parsed with Zod
│   ├── controllers/          # HTTP request handlers & response mapping
│   ├── db/                   # Prisma client singleton
│   ├── errors/               # Standard AppError and ErrorCodes
│   ├── jobs/                 # BullMQ queues & background workers (Telegram)
│   ├── middleware/           # Auth, RBAC, approval checks, rate limiters, error handling
│   ├── realtime/             # Socket.IO gateway & event dispatchers
│   ├── repositories/         # Prisma query abstraction layer
│   ├── routes/               # Express versioned routes (/api/v1/*)
│   ├── services/             # Core business logic
│   ├── storage/              # S3 / MinIO storage adapter
│   └── server.ts             # Express & HTTP server bootstrap
└── tests/                    # Integration and unit tests
```

## Running the API

```bash
# Install dependencies
npm install

# Run database migrations
npm --workspace=@yegnabet/api run prisma:migrate

# Seed admin and sample listings
npm --workspace=@yegnabet/api run prisma:seed

# Start development server
npm --workspace=@yegnabet/api run dev

# Run test suite
npm --workspace=@yegnabet/api run test
```

## Supabase Data Migration

The repository includes a data migration script to import legacy Supabase data into the new PostgreSQL database:

```bash
# 1. Dry run against live Supabase (safe preview)
npm --workspace=@yegnabet/api run migrate:supabase -- --dry-run

# 2. Live migration from Supabase
npm --workspace=@yegnabet/api run migrate:supabase

# 3. Export data from Supabase to a JSON file (no DB writes)
npm --workspace=@yegnabet/api run migrate:supabase -- --export-only scripts/dump.json

# 4. Migrate from an exported JSON file
npm --workspace=@yegnabet/api run migrate:supabase -- --file scripts/dump.json

# 5. Verbose log with password reset links printed
npm --workspace=@yegnabet/api run migrate:supabase -- --verbose
```

### Password Resets for Migrated Users
Because Supabase password hashes cannot be decoded or directly converted into argon2id hashes, all migrated user accounts are initialized with an unguessable locked password hash and assigned a secure 30-day password reset token in the `password_reset_tokens` table. Migrated users can immediately set a new password via the `/reset-password` screen or API endpoint.

