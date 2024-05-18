/*
  Warnings:

  - You are about to drop the `buyTokenHistorys` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "buyTokenHistorys" DROP CONSTRAINT "buyTokenHistorys_userId_fkey";

-- DropTable
DROP TABLE "buyTokenHistorys";

-- CreateTable
CREATE TABLE "buyCoinHistorys" (
    "id" TEXT NOT NULL,
    "coinPrice" DOUBLE PRECISION NOT NULL,
    "toalPrice" DOUBLE PRECISION NOT NULL,
    "coinAmount" DOUBLE PRECISION NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "buyCoinHistorys_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "buyCoinHistorys" ADD CONSTRAINT "buyCoinHistorys_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
