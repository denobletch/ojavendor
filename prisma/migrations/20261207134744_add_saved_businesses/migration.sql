-- CreateTable
CREATE TABLE "SavedBusiness" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "vendorProfileId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedBusiness_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SavedBusiness_customerId_idx" ON "SavedBusiness"("customerId");

-- CreateIndex
CREATE INDEX "SavedBusiness_vendorProfileId_idx" ON "SavedBusiness"("vendorProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "SavedBusiness_customerId_vendorProfileId_key" ON "SavedBusiness"("customerId", "vendorProfileId");

-- AddForeignKey
ALTER TABLE "SavedBusiness" ADD CONSTRAINT "SavedBusiness_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedBusiness" ADD CONSTRAINT "SavedBusiness_vendorProfileId_fkey" FOREIGN KEY ("vendorProfileId") REFERENCES "VendorProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
