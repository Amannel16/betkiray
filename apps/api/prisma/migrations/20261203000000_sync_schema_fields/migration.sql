-- Sync schema fields added after initial roommate migration
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "push_token" TEXT;

ALTER TABLE "rooms" ADD COLUMN IF NOT EXISTS "is_duplicate_likely" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "rooms" ADD COLUMN IF NOT EXISTS "duplicate_of_id" UUID;
ALTER TABLE "rooms" ADD COLUMN IF NOT EXISTS "video_url" TEXT;
ALTER TABLE "rooms" ADD COLUMN IF NOT EXISTS "video_thumbnail_url" TEXT;

ALTER TABLE "roommate_listings" ADD COLUMN IF NOT EXISTS "video_url" TEXT;

CREATE TABLE IF NOT EXISTS "phone_verifications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "phone" TEXT NOT NULL,
    "otp_hash" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "phone_verifications_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "phone_verifications_phone_key" ON "phone_verifications"("phone");
CREATE INDEX IF NOT EXISTS "phone_verifications_phone_idx" ON "phone_verifications"("phone");
