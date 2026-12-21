-- AlterTable
ALTER TABLE "VendorProfile" ADD COLUMN     "acceptingNewRequests" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "businessEmail" TEXT,
ADD COLUMN     "businessHours" TEXT,
ADD COLUMN     "callOutPolicy" TEXT,
ADD COLUMN     "cancellationPolicy" TEXT,
ADD COLUMN     "emergencyAvailability" TEXT,
ADD COLUMN     "maxTravelDistance" TEXT,
ADD COLUMN     "paymentTerms" TEXT,
ADD COLUMN     "publicPhone" TEXT,
ADD COLUMN     "serviceAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "showPhoneNumber" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "website" TEXT;
