-- CreateEnum
CREATE TYPE "DepositMethodStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateTable
CREATE TABLE "depositMethods" (
    "id" TEXT NOT NULL,
    "paymentMethod" TEXT NOT NULL,
    "network" TEXT NOT NULL,
    "walletNo" TEXT NOT NULL,
    "minimum" INTEGER NOT NULL,
    "maximum" INTEGER NOT NULL,
    "status" "DepositMethodStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "depositMethods_pkey" PRIMARY KEY ("id")
);
