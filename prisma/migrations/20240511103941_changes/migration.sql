/*
  Warnings:

  - You are about to drop the column `TrxId` on the `depositRequests` table. All the data in the column will be lost.
  - Added the required column `trxId` to the `depositRequests` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "depositRequests" DROP COLUMN "TrxId",
ADD COLUMN     "trxId" TEXT NOT NULL;
