/*
  Warnings:

  - Added the required column `nftId` to the `nftPurchesHistory` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "nftPurchesHistory" ADD COLUMN     "nftId" TEXT NOT NULL,
ADD COLUMN     "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
