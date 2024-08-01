-- CreateTable
CREATE TABLE "nftPurchaseLevelBonusHistory" (
    "id" TEXT NOT NULL,
    "bonusAmount" DOUBLE PRECISION NOT NULL,
    "email" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nftPurchaseLevelBonusHistory_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "nftPurchaseLevelBonusHistory" ADD CONSTRAINT "nftPurchaseLevelBonusHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
