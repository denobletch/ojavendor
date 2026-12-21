-- CreateEnum
CREATE TYPE "ReportTargetType" AS ENUM ('BUSINESS', 'USER', 'REVIEW');

-- CreateEnum
CREATE TYPE "SafetyReportStatus" AS ENUM ('PENDING', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED');

-- CreateEnum
CREATE TYPE "AppealDecisionType" AS ENUM ('MODERATION', 'VERIFICATION', 'ACCOUNT');

-- CreateEnum
CREATE TYPE "SafetyAppealStatus" AS ENUM ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "SafetyReport" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "targetType" "ReportTargetType" NOT NULL,
    "targetId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "details" VARCHAR(3000) NOT NULL,
    "status" "SafetyReportStatus" NOT NULL DEFAULT 'PENDING',
    "reviewNote" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SafetyReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SafetyAppeal" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "decisionType" "AppealDecisionType" NOT NULL,
    "reason" TEXT NOT NULL,
    "details" VARCHAR(3000) NOT NULL,
    "status" "SafetyAppealStatus" NOT NULL DEFAULT 'PENDING',
    "reviewNote" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SafetyAppeal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SafetyReport_customerId_createdAt_idx" ON "SafetyReport"("customerId", "createdAt");

-- CreateIndex
CREATE INDEX "SafetyReport_targetType_targetId_idx" ON "SafetyReport"("targetType", "targetId");

-- CreateIndex
CREATE INDEX "SafetyReport_status_createdAt_idx" ON "SafetyReport"("status", "createdAt");

-- CreateIndex
CREATE INDEX "SafetyReport_reviewedById_idx" ON "SafetyReport"("reviewedById");

-- CreateIndex
CREATE INDEX "SafetyAppeal_customerId_createdAt_idx" ON "SafetyAppeal"("customerId", "createdAt");

-- CreateIndex
CREATE INDEX "SafetyAppeal_decisionType_idx" ON "SafetyAppeal"("decisionType");

-- CreateIndex
CREATE INDEX "SafetyAppeal_status_createdAt_idx" ON "SafetyAppeal"("status", "createdAt");

-- CreateIndex
CREATE INDEX "SafetyAppeal_reviewedById_idx" ON "SafetyAppeal"("reviewedById");

-- AddForeignKey
ALTER TABLE "SafetyReport" ADD CONSTRAINT "SafetyReport_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SafetyReport" ADD CONSTRAINT "SafetyReport_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SafetyAppeal" ADD CONSTRAINT "SafetyAppeal_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SafetyAppeal" ADD CONSTRAINT "SafetyAppeal_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
