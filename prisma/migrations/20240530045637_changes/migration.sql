/*
  Warnings:

  - You are about to drop the `dayliBonus` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "dayliBonus" DROP CONSTRAINT "dayliBonus_userId_fkey";

-- DropForeignKey
ALTER TABLE "dayliBonus" DROP CONSTRAINT "dayliBonus_userStakeId_fkey";

-- DropTable
DROP TABLE "dayliBonus";

-- CreateTable
CREATE TABLE "dailyBonus" (
    "id" TEXT NOT NULL,
    "dailyRoy" DOUBLE PRECISION NOT NULL,
    "userId" TEXT NOT NULL,
    "userStakeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dailyBonus_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "dailyBonus" ADD CONSTRAINT "dailyBonus_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dailyBonus" ADD CONSTRAINT "dailyBonus_userStakeId_fkey" FOREIGN KEY ("userStakeId") REFERENCES "userStakes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
