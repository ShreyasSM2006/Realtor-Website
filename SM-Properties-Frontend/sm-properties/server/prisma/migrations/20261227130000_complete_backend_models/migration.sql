-- CreateEnum
CREATE TYPE "SiteVisitStatus" AS ENUM ('REQUESTED', 'SCHEDULED', 'COMPLETED', 'CANCELLED');

-- AlterTable
ALTER TABLE "Inquiry" ADD COLUMN     "internalNotes" TEXT,
ADD COLUMN     "source" TEXT NOT NULL DEFAULT 'WEBSITE',
ADD COLUMN     "topic" TEXT;

-- AlterTable
ALTER TABLE "Location" ADD COLUMN     "slug" TEXT;

-- AlterTable
ALTER TABLE "OwnerSubmission" ADD COLUMN     "convertedPropertyId" TEXT,
ADD COLUMN     "furnishing" "Furnishing",
ADD COLUMN     "internalNotes" TEXT,
ADD COLUMN     "ownershipStatus" TEXT,
ADD COLUMN     "timeline" TEXT;

-- AlterTable
ALTER TABLE "Property" ADD COLUMN     "archivedAt" TIMESTAMP(3),
ADD COLUMN     "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "publishedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "PropertyImage" ADD COLUMN     "provider" TEXT NOT NULL DEFAULT 'URL';

-- CreateTable
CREATE TABLE "SiteVisit" (
    "id" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT NOT NULL,
    "propertyId" TEXT,
    "propertyTitle" TEXT,
    "propertyReference" TEXT,
    "visitDate" TIMESTAMP(3) NOT NULL,
    "visitTime" TEXT,
    "message" TEXT,
    "notes" TEXT,
    "status" "SiteVisitStatus" NOT NULL DEFAULT 'REQUESTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteVisit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "businessName" TEXT NOT NULL DEFAULT 'SM Properties',
    "representativeName" TEXT NOT NULL DEFAULT 'Shreyas Mahajan',
    "businessEmail" TEXT NOT NULL DEFAULT 'hello@smproperties.in',
    "businessPhone" TEXT NOT NULL DEFAULT '+91 90000 00000',
    "whatsappNumber" TEXT NOT NULL DEFAULT '919000000000',
    "businessAddress" TEXT NOT NULL DEFAULT 'Thane West, Maharashtra, India',
    "businessHours" TEXT NOT NULL DEFAULT 'Mon – Sun · By appointment',
    "notifyEnquiries" BOOLEAN NOT NULL DEFAULT true,
    "notifySiteVisits" BOOLEAN NOT NULL DEFAULT true,
    "notifyOwnerSubmissions" BOOLEAN NOT NULL DEFAULT true,
    "showFeaturedProperties" BOOLEAN NOT NULL DEFAULT true,
    "showTestimonials" BOOLEAN NOT NULL DEFAULT true,
    "maintenanceMode" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SiteVisit_status_idx" ON "SiteVisit"("status");

-- CreateIndex
CREATE INDEX "SiteVisit_propertyId_idx" ON "SiteVisit"("propertyId");

-- CreateIndex
CREATE INDEX "SiteVisit_visitDate_idx" ON "SiteVisit"("visitDate");

-- CreateIndex
CREATE INDEX "SiteVisit_createdAt_idx" ON "SiteVisit"("createdAt");

-- CreateIndex
CREATE INDEX "Inquiry_createdAt_idx" ON "Inquiry"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Location_slug_key" ON "Location"("slug");

-- CreateIndex
CREATE INDEX "Location_slug_idx" ON "Location"("slug");

-- CreateIndex
CREATE INDEX "OwnerSubmission_createdAt_idx" ON "OwnerSubmission"("createdAt");

-- CreateIndex
CREATE INDEX "Property_isFeatured_idx" ON "Property"("isFeatured");

-- CreateIndex
CREATE INDEX "Property_bedrooms_idx" ON "Property"("bedrooms");

-- CreateIndex
CREATE INDEX "Property_createdAt_idx" ON "Property"("createdAt");

-- AddForeignKey
ALTER TABLE "SiteVisit" ADD CONSTRAINT "SiteVisit_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE SET NULL ON UPDATE CASCADE;

