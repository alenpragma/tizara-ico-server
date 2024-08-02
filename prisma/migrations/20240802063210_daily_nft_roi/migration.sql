-- CreateTable
CREATE TABLE "nftDailyRoiHistory" (
    "id" TEXT NOT NULL,
    "dailyRoi" DOUBLE PRECISION NOT NULL,
    "userId" TEXT NOT NULL,
    "myNftId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nftDailyRoiHistory_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "nftDailyRoiHistory" ADD CONSTRAINT "nftDailyRoiHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nftDailyRoiHistory" ADD CONSTRAINT "nftDailyRoiHistory_myNftId_fkey" FOREIGN KEY ("myNftId") REFERENCES "nftPurchesHistory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
