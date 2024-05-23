/*
  Warnings:

  - You are about to drop the `generalSettings` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "generalSettings";

-- CreateTable
CREATE TABLE "coinSettings" (
    "id" TEXT NOT NULL,
    "coinPrice" DOUBLE PRECISION NOT NULL,
    "minCoin" DOUBLE PRECISION NOT NULL,
    "maxCoin" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "coinSettings_pkey" PRIMARY KEY ("id")
);
