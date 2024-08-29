-- AlterTable
ALTER TABLE "nftPurchaseLevelBonusHistory" ADD COLUMN     "bountyStatus" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "nftProfitBountyHistorys" (
    "id" TEXT NOT NULL,
    "profit" DOUBLE PRECISION NOT NULL,
    "level" TEXT NOT NULL,
    "nftDailyRoiHistoryId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nftProfitBountyHistorys_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "nftProfitBountyHistorys" ADD CONSTRAINT "nftProfitBountyHistorys_nftDailyRoiHistoryId_fkey" FOREIGN KEY ("nftDailyRoiHistoryId") REFERENCES "nftDailyRoiHistory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nftProfitBountyHistorys" ADD CONSTRAINT "nftProfitBountyHistorys_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
