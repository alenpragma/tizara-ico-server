/*
  Warnings:

  - You are about to drop the column `bonusAmount` on the `dayliBonus` table. All the data in the column will be lost.
  - Added the required column `dailyRoy` to the `dayliBonus` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "dayliBonus" DROP COLUMN "bonusAmount",
ADD COLUMN     "dailyRoy" DOUBLE PRECISION NOT NULL;
