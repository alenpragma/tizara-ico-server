/*
  Warnings:

  - You are about to drop the column `walletId` on the `userStakes` table. All the data in the column will be lost.
  - Added the required column `dailyRoy` to the `userStakes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `stakeAmount` to the `userStakes` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "userStakes" DROP CONSTRAINT "userStakes_walletId_fkey";

-- AlterTable
ALTER TABLE "userStakes" DROP COLUMN "walletId",
ADD COLUMN     "dailyRoy" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "stakeAmount" DOUBLE PRECISION NOT NULL;
