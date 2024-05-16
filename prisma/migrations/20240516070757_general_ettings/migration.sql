/*
  Warnings:

  - You are about to drop the column `stackWallet` on the `wallets` table. All the data in the column will be lost.
  - Added the required column `stakeWallet` to the `wallets` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "wallets" DROP COLUMN "stackWallet",
ADD COLUMN     "stakeWallet" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "generalSettings" (
    "id" TEXT NOT NULL,
    "coinPrice" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "generalSettings_pkey" PRIMARY KEY ("id")
);
