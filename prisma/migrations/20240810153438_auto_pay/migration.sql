-- CreateEnum
CREATE TYPE "RoleType" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "Status" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "DepositMethodStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "DepositRequestStatus" AS ENUM ('PENDING', 'APPROVE', 'REJECT');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "referralCode" TEXT NOT NULL,
    "privateKey" TEXT,
    "address" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "isRcm" BOOLEAN NOT NULL DEFAULT false,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "role" "RoleType" NOT NULL DEFAULT 'USER',
    "profileImage" TEXT,
    "myReferralCode" TEXT NOT NULL,
    "referralCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wallets" (
    "id" TEXT NOT NULL,
    "depositWallet" DOUBLE PRECISION NOT NULL,
    "icoWallet" DOUBLE PRECISION NOT NULL,
    "nativeWallet" DOUBLE PRECISION NOT NULL,
    "stakeWallet" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "wallets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rcmSetting" (
    "id" TEXT NOT NULL,
    "targetedRefer" INTEGER NOT NULL,
    "targetedReferBonus" INTEGER NOT NULL,
    "teamSize" INTEGER NOT NULL,
    "freeSignUpBonus" INTEGER NOT NULL,
    "levelOne" INTEGER NOT NULL,
    "levelTwo" INTEGER NOT NULL,
    "levelThree" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rcmSetting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactionHistorys" (
    "id" TEXT NOT NULL,
    "bonusFrom" TEXT NOT NULL,
    "amount" INTEGER NOT NULL DEFAULT 0,
    "charge" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "transactionHistorys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "depositMethods" (
    "id" TEXT NOT NULL,
    "paymentMethod" TEXT NOT NULL,
    "network" TEXT NOT NULL,
    "walletNo" TEXT NOT NULL,
    "minimum" INTEGER NOT NULL,
    "maximum" INTEGER NOT NULL,
    "status" "DepositMethodStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "depositMethods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "depositRequests" (
    "id" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "trxId" TEXT NOT NULL,
    "address" TEXT DEFAULT '',
    "userId" TEXT NOT NULL,
    "depositMethodId" TEXT NOT NULL,
    "status" "DepositRequestStatus" NOT NULL DEFAULT 'PENDING',
    "isAdminUpdate" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "depositRequests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "coinSettings" (
    "id" TEXT NOT NULL,
    "coinPrice" DOUBLE PRECISION NOT NULL,
    "minCoin" DOUBLE PRECISION NOT NULL,
    "maxCoin" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "coinSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buyCoinHistorys" (
    "id" TEXT NOT NULL,
    "coinPrice" DOUBLE PRECISION NOT NULL,
    "totalPrice" DOUBLE PRECISION NOT NULL,
    "coinAmount" DOUBLE PRECISION NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "buyCoinHistorys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stakeCoinPlans" (
    "id" TEXT NOT NULL,
    "planName" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "minimum" DOUBLE PRECISION NOT NULL,
    "apy" INTEGER NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stakeCoinPlans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "userStakes" (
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
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "userStakes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stakeBonusLevel" (
    "id" TEXT NOT NULL,
    "levelOne" DOUBLE PRECISION NOT NULL,
    "levelTwo" DOUBLE PRECISION NOT NULL,
    "levelThree" DOUBLE PRECISION NOT NULL,
    "levelFour" DOUBLE PRECISION NOT NULL,
    "levelFive" DOUBLE PRECISION NOT NULL,
    "levelSix" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stakeBonusLevel_pkey" PRIMARY KEY ("id")
);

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

-- CreateTable
CREATE TABLE "nft" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "img" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "walletName" TEXT,
    "quantity" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "dailyRoi" INTEGER NOT NULL,
    "duration" INTEGER NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nft_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nftBonusLevel" (
    "id" TEXT NOT NULL,
    "levelOne" DOUBLE PRECISION NOT NULL,
    "levelTwo" DOUBLE PRECISION NOT NULL,
    "levelThree" DOUBLE PRECISION NOT NULL,
    "levelFour" DOUBLE PRECISION NOT NULL,
    "levelFive" DOUBLE PRECISION NOT NULL,
    "levelSix" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nftBonusLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nftWallet" (
    "id" TEXT NOT NULL,
    "dome" INTEGER NOT NULL DEFAULT 0,
    "domePrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "wagon" INTEGER NOT NULL DEFAULT 0,
    "wagonPrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "hotelAndResort" INTEGER NOT NULL DEFAULT 0,
    "hotelAndResortPrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "land" INTEGER NOT NULL DEFAULT 0,
    "landPrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nftWallet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nftPurchesHistory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "dailyRoi" DOUBLE PRECISION NOT NULL,
    "totalRoi" DOUBLE PRECISION NOT NULL,
    "monthlyRoi" DOUBLE PRECISION NOT NULL,
    "duration" INTEGER NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "nftId" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastDistributionDate" TIMESTAMP(3),
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nftPurchesHistory_pkey" PRIMARY KEY ("id")
);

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

-- CreateTable
CREATE TABLE "IsVerifideEmail" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "token" TEXT,
    "status" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IsVerifideEmail_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_myReferralCode_key" ON "users"("myReferralCode");

-- CreateIndex
CREATE UNIQUE INDEX "wallets_userId_key" ON "wallets"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "nftWallet_userId_key" ON "nftWallet"("userId");

-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactionHistorys" ADD CONSTRAINT "transactionHistorys_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "depositRequests" ADD CONSTRAINT "depositRequests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "depositRequests" ADD CONSTRAINT "depositRequests_depositMethodId_fkey" FOREIGN KEY ("depositMethodId") REFERENCES "depositMethods"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buyCoinHistorys" ADD CONSTRAINT "buyCoinHistorys_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "userStakes" ADD CONSTRAINT "userStakes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stakeBonusHistorys" ADD CONSTRAINT "stakeBonusHistorys_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dailyBonus" ADD CONSTRAINT "dailyBonus_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dailyBonus" ADD CONSTRAINT "dailyBonus_userStakeId_fkey" FOREIGN KEY ("userStakeId") REFERENCES "userStakes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nftWallet" ADD CONSTRAINT "nftWallet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nftPurchesHistory" ADD CONSTRAINT "nftPurchesHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nftPurchaseLevelBonusHistory" ADD CONSTRAINT "nftPurchaseLevelBonusHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nftDailyRoiHistory" ADD CONSTRAINT "nftDailyRoiHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nftDailyRoiHistory" ADD CONSTRAINT "nftDailyRoiHistory_myNftId_fkey" FOREIGN KEY ("myNftId") REFERENCES "nftPurchesHistory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
