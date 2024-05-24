-- CreateEnum
CREATE TYPE "Status" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateTable
CREATE TABLE "stakeCoinPlans" (
    "id" TEXT NOT NULL,
    "planName" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "minimum" DOUBLE PRECISION NOT NULL,
    "apy" INTEGER NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stakeCoinPlans_pkey" PRIMARY KEY ("id")
);
