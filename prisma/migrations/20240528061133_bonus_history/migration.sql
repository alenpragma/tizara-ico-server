/*
  Warnings:

  - You are about to drop the `stakeBonusHistory` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "stakeBonusHistory" DROP CONSTRAINT "stakeBonusHistory_userId_fkey";

-- DropTable
DROP TABLE "stakeBonusHistory";

-- CreateTable
CREATE TABLE "stakeBonusHistorys" (
    "id" TEXT NOT NULL,
    "bonusAmount" DOUBLE PRECISION NOT NULL,
    "email" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stakeBonusHistorys_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "stakeBonusHistorys" ADD CONSTRAINT "stakeBonusHistorys_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
