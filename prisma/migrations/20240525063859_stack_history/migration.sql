-- CreateTable
CREATE TABLE "userStakes" (
    "id" TEXT NOT NULL,
    "planName" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "apy" INTEGER NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "userId" TEXT NOT NULL,
    "walletId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "userStakes_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "userStakes" ADD CONSTRAINT "userStakes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "userStakes" ADD CONSTRAINT "userStakes_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "wallets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
