/*
  Warnings:

  - Added the required column `userStakeId` to the `dayliBonus` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "dayliBonus" ADD COLUMN     "userStakeId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "dayliBonus" ADD CONSTRAINT "dayliBonus_userStakeId_fkey" FOREIGN KEY ("userStakeId") REFERENCES "userStakes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
