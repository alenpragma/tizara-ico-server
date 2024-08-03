/*
  Warnings:

  - Added the required column `dailyRoi` to the `nftPurchesHistory` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "nftPurchesHistory" ADD COLUMN     "dailyRoi" DOUBLE PRECISION NOT NULL;
