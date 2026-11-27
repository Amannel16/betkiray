-- AlterEnum notification_type
ALTER TYPE "notification_type" ADD VALUE IF NOT EXISTS 'roommate_application_received';
ALTER TYPE "notification_type" ADD VALUE IF NOT EXISTS 'roommate_application_accepted';
ALTER TYPE "notification_type" ADD VALUE IF NOT EXISTS 'roommate_application_rejected';
ALTER TYPE "notification_type" ADD VALUE IF NOT EXISTS 'roommate_listing_approved';
ALTER TYPE "notification_type" ADD VALUE IF NOT EXISTS 'roommate_listing_rejected';

-- CreateEnum roommate_listing_type
CREATE TYPE "roommate_listing_type" AS ENUM ('offering_shared_room', 'seeking_roommate');

-- CreateEnum roommate_accommodation_type
CREATE TYPE "roommate_accommodation_type" AS ENUM ('apartment', 'condo', 'house', 'studio', 'shared_room', 'other');

-- CreateEnum roommate_profile_category
CREATE TYPE "roommate_profile_category" AS ENUM ('student', 'employee', 'business_owner', 'freelancer', 'other');

-- CreateEnum roommate_listing_status
CREATE TYPE "roommate_listing_status" AS ENUM ('pending', 'approved', 'rejected', 'closed', 'expired');

-- CreateEnum roommate_application_status
CREATE TYPE "roommate_application_status" AS ENUM ('pending', 'accepted', 'rejected', 'withdrawn', 'cancelled', 'completed');

-- CreateTable roommate_listings
CREATE TABLE "roommate_listings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "listing_type" "roommate_listing_type" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "neighborhood" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "accommodation_type" "roommate_accommodation_type" NOT NULL,
    "total_rent" DECIMAL(10,2) NOT NULL,
    "monthly_contribution" DECIMAL(10,2) NOT NULL,
    "deposit_amount" DECIMAL(10,2) DEFAULT 0,
    "utility_expenses" DECIMAL(10,2) DEFAULT 0,
    "available_spaces" INTEGER NOT NULL DEFAULT 1,
    "current_occupants" INTEGER NOT NULL DEFAULT 1,
    "max_occupants" INTEGER NOT NULL DEFAULT 2,
    "bedrooms" INTEGER NOT NULL DEFAULT 1,
    "bathrooms" INTEGER NOT NULL DEFAULT 1,
    "is_furnished" BOOLEAN NOT NULL DEFAULT false,
    "amenities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "move_in_date" TIMESTAMPTZ,
    "duration_of_stay" TEXT,
    "profile_category" "roommate_profile_category" NOT NULL,
    "permission_confirmed" BOOLEAN NOT NULL DEFAULT true,
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" "roommate_listing_status" NOT NULL DEFAULT 'pending',
    "rejection_reason" TEXT,
    "expires_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "roommate_listings_pkey" PRIMARY KEY ("id")
);

-- CreateTable roommate_preferences
CREATE TABLE "roommate_preferences" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "listing_id" UUID NOT NULL,
    "smoking" TEXT,
    "pets" TEXT,
    "cleanliness" TEXT,
    "sleep_schedule" TEXT,
    "guests" TEXT,
    "work_schedule" TEXT,
    "shared_kitchen" TEXT,
    "living_environment" TEXT,
    "preferred_gender" TEXT,
    "preferred_category" "roommate_profile_category",
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roommate_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable roommate_applications
CREATE TABLE "roommate_applications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "listing_id" UUID NOT NULL,
    "applicant_id" UUID NOT NULL,
    "introduction" TEXT NOT NULL,
    "proposed_contribution" DECIMAL(10,2),
    "intended_move_in_date" TIMESTAMPTZ,
    "requirements" TEXT,
    "viewing_requested" BOOLEAN NOT NULL DEFAULT false,
    "status" "roommate_application_status" NOT NULL DEFAULT 'pending',
    "host_notes" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roommate_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable saved_roommate_listings
CREATE TABLE "saved_roommate_listings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "listing_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "saved_roommate_listings_pkey" PRIMARY KEY ("id")
);

-- CreateTable roommate_reports
CREATE TABLE "roommate_reports" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "reporter_id" UUID NOT NULL,
    "listing_id" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "details" TEXT,
    "status" "report_status" NOT NULL DEFAULT 'pending',
    "admin_notes" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roommate_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "roommate_listings_status_listing_type_city_area_idx" ON "roommate_listings"("status", "listing_type", "city", "area");
CREATE INDEX "roommate_listings_user_id_idx" ON "roommate_listings"("user_id");
CREATE INDEX "roommate_listings_monthly_contribution_idx" ON "roommate_listings"("monthly_contribution");
CREATE INDEX "roommate_listings_deleted_at_idx" ON "roommate_listings"("deleted_at");
CREATE INDEX "roommate_listings_created_at_idx" ON "roommate_listings"("created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "roommate_preferences_listing_id_key" ON "roommate_preferences"("listing_id");

-- CreateIndex
CREATE UNIQUE INDEX "roommate_applications_listing_id_applicant_id_key" ON "roommate_applications"("listing_id", "applicant_id");
CREATE INDEX "roommate_applications_listing_id_status_idx" ON "roommate_applications"("listing_id", "status");
CREATE INDEX "roommate_applications_applicant_id_status_idx" ON "roommate_applications"("applicant_id", "status");
CREATE INDEX "roommate_applications_created_at_idx" ON "roommate_applications"("created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "saved_roommate_listings_user_id_listing_id_key" ON "saved_roommate_listings"("user_id", "listing_id");
CREATE INDEX "saved_roommate_listings_user_id_idx" ON "saved_roommate_listings"("user_id");

-- CreateIndex
CREATE INDEX "roommate_reports_listing_id_idx" ON "roommate_reports"("listing_id");
CREATE INDEX "roommate_reports_status_created_at_idx" ON "roommate_reports"("status", "created_at" DESC);

-- AddForeignKey
ALTER TABLE "roommate_listings" ADD CONSTRAINT "roommate_listings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roommate_preferences" ADD CONSTRAINT "roommate_preferences_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "roommate_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roommate_applications" ADD CONSTRAINT "roommate_applications_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "roommate_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roommate_applications" ADD CONSTRAINT "roommate_applications_applicant_id_fkey" FOREIGN KEY ("applicant_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_roommate_listings" ADD CONSTRAINT "saved_roommate_listings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_roommate_listings" ADD CONSTRAINT "saved_roommate_listings_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "roommate_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roommate_reports" ADD CONSTRAINT "roommate_reports_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roommate_reports" ADD CONSTRAINT "roommate_reports_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "roommate_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

