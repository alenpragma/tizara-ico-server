-- AlterTable
ALTER TABLE "users" ADD COLUMN     "identificationNo" TEXT;

-- CreateTable
CREATE TABLE "withdrawSettings" (
    "id" TEXT NOT NULL,
    "withdrawCooldownPeriodDays" INTEGER NOT NULL DEFAULT 0,
    "minAmount" DOUBLE PRECISION DEFAULT 0,
    "maxAmount" DOUBLE PRECISION DEFAULT 0,
    "fee" INTEGER DEFAULT 0,
    "withdrawStatus" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "withdrawSettings_pkey" PRIMARY KEY ("id")
);
