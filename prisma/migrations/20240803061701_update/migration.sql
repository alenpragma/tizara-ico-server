/*
  Warnings:

  - Made the column `dailyRoi` on table `nft` required. This step will fail if there are existing NULL values in that column.
  - Made the column `duration` on table `nft` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "nft" ALTER COLUMN "dailyRoi" SET NOT NULL,
ALTER COLUMN "duration" SET NOT NULL;
