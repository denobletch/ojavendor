-- CreateEnum
CREATE TYPE "ServicePricingModel" AS ENUM ('STARTING_PRICE', 'FIXED_PRICE', 'QUOTE_REQUIRED');

-- CreateEnum
CREATE TYPE "ServiceStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "moderationReviewNote" TEXT,
ADD COLUMN     "moderationReviewedAt" TIMESTAMP(3),
ADD COLUMN     "moderationReviewedById" TEXT;

-- CreateTable
CREATE TABLE "Service" (
    "id" TEXT NOT NULL,
    "vendorProfileId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "pricingModel" "ServicePricingModel" NOT NULL,
    "price" DECIMAL(12,2),
    "serviceArea" TEXT,
    "availability" TEXT,
    "additionalInfo" TEXT,
    "imageUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" "ServiceStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Service_vendorProfileId_idx" ON "Service"("vendorProfileId");

-- CreateIndex
CREATE INDEX "Service_category_idx" ON "Service"("category");

-- CreateIndex
CREATE INDEX "Service_status_idx" ON "Service"("status");

-- CreateIndex
CREATE INDEX "Message_moderationReviewedById_idx" ON "Message"("moderationReviewedById");

-- AddForeignKey
ALTER TABLE "Service" ADD CONSTRAINT "Service_vendorProfileId_fkey" FOREIGN KEY ("vendorProfileId") REFERENCES "VendorProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_moderationReviewedById_fkey" FOREIGN KEY ("moderationReviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
