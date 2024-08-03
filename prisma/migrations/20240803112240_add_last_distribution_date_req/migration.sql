/*
  Warnings:

  - Made the column `lastDistributionDate` on table `nftPurchesHistory` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "nftPurchesHistory" ALTER COLUMN "lastDistributionDate" SET NOT NULL;
