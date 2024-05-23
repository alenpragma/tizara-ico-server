/*
  Warnings:

  - Added the required column `maxCoin` to the `generalSettings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `minCoin` to the `generalSettings` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "generalSettings" ADD COLUMN     "maxCoin" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "minCoin" DOUBLE PRECISION NOT NULL;

-- CreateTable
CREATE TABLE "buyTokenHistorys" (
    "id" TEXT NOT NULL,
    "coinPrice" DOUBLE PRECISION NOT NULL,
    "toalPrice" DOUBLE PRECISION NOT NULL,
    "coinAmount" DOUBLE PRECISION NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "buyTokenHistorys_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "buyTokenHistorys" ADD CONSTRAINT "buyTokenHistorys_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
