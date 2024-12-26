-- AlterTable
ALTER TABLE "users" ADD COLUMN     "rank" TEXT;

-- CreateTable
CREATE TABLE "userStakeLogs" (
    "id" TEXT NOT NULL,
    "planName" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "wallet" TEXT,
    "apy" INTEGER NOT NULL,
    "stakeAmount" DOUBLE PRECISION NOT NULL,
    "dailyRoy" DOUBLE PRECISION NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "userStakeLogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dailyStakeLogsBonus" (
    "id" TEXT NOT NULL,
    "dailyRoy" DOUBLE PRECISION NOT NULL,
    "userId" TEXT NOT NULL,
    "userStakeId" TEXT NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dailyStakeLogsBonus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stakeLogsBountyHistorys" (
    "id" TEXT NOT NULL,
    "profit" DOUBLE PRECISION NOT NULL,
    "level" TEXT NOT NULL,
    "bonusId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "stakeLogsBountyHistorys_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "userStakeLogs" ADD CONSTRAINT "userStakeLogs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dailyStakeLogsBonus" ADD CONSTRAINT "dailyStakeLogsBonus_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dailyStakeLogsBonus" ADD CONSTRAINT "dailyStakeLogsBonus_userStakeId_fkey" FOREIGN KEY ("userStakeId") REFERENCES "userStakeLogs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stakeLogsBountyHistorys" ADD CONSTRAINT "stakeLogsBountyHistorys_bonusId_fkey" FOREIGN KEY ("bonusId") REFERENCES "dailyStakeLogsBonus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stakeLogsBountyHistorys" ADD CONSTRAINT "stakeLogsBountyHistorys_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
