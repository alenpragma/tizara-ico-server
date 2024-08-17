-- CreateTable
CREATE TABLE "profitBountyHistorys" (
    "id" TEXT NOT NULL,
    "profit" DOUBLE PRECISION NOT NULL,
    "level" TEXT NOT NULL,
    "bonusId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "profitBountyHistorys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "profitBountyBonusLevel" (
    "id" TEXT NOT NULL,
    "levelOne" DOUBLE PRECISION NOT NULL,
    "levelTwo" DOUBLE PRECISION NOT NULL,
    "levelThree" DOUBLE PRECISION NOT NULL,
    "levelFour" DOUBLE PRECISION NOT NULL,
    "levelFive" DOUBLE PRECISION NOT NULL,
    "levelSix" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "profitBountyBonusLevel_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "profitBountyHistorys" ADD CONSTRAINT "profitBountyHistorys_bonusId_fkey" FOREIGN KEY ("bonusId") REFERENCES "dailyBonus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "profitBountyHistorys" ADD CONSTRAINT "profitBountyHistorys_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
