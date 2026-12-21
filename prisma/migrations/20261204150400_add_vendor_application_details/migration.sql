-- AlterTable
ALTER TABLE "VendorProfile" ADD COLUMN     "availability" TEXT,
ADD COLUMN     "businessType" TEXT,
ADD COLUMN     "customerPolicy" TEXT,
ADD COLUMN     "location" TEXT,
ADD COLUMN     "serviceModes" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "services" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "startingPrice" TEXT,
ADD COLUMN     "yearsInBusiness" TEXT;
