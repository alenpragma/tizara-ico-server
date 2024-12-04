-- CreateEnum
CREATE TYPE "RoleType" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "Status" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "DepositMethodStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "DepositRequestStatus" AS ENUM ('PENDING', 'APPROVE', 'REJECT');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'APPROVE', 'REJECT');

-- CreateEnum
CREATE TYPE "KycStatus" AS ENUM ('PENDING', 'APPROVE', 'REJECT');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');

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
    "myReferralCode" TEXT NOT NULL,
    "referralCount" INTEGER NOT NULL DEFAULT 0,
    "profileImage" TEXT,
    "nidPassFront" TEXT,
    "nidPassback" TEXT,
    "identificationNo" TEXT,
    "isProfileVerifyed" BOOLEAN NOT NULL DEFAULT false,
    "isPhoneVerifyed" BOOLEAN NOT NULL DEFAULT false,
    "isFronNidPassVerifyed" BOOLEAN NOT NULL DEFAULT false,
    "isBackNidPassVerifyed" BOOLEAN NOT NULL DEFAULT false,
    "isKycVerifyed" BOOLEAN NOT NULL DEFAULT false,
    "kycStatus" "KycStatus",
    "message" TEXT,
    "isSpecialRcm" BOOLEAN NOT NULL DEFAULT false,
    "specialRcmAt" TIMESTAMP(3),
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
    "newIcoWallet" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "nftWallet" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "rcmWallet" DOUBLE PRECISION NOT NULL DEFAULT 0,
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
    "isProcessing" BOOLEAN,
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
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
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
    "levelSeven" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelEight" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelNine" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelTen" DOUBLE PRECISION NOT NULL DEFAULT 0,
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
    "status" BOOLEAN NOT NULL DEFAULT false,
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
    "levelSeven" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelEight" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelNine" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelTen" DOUBLE PRECISION NOT NULL DEFAULT 0,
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
    "bountyStatus" BOOLEAN NOT NULL DEFAULT false,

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
    "bountyStatus" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "nftDailyRoiHistory_pkey" PRIMARY KEY ("id")
);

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
    "levelSeven" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelEight" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelNine" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelTen" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "profitBountyBonusLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nftProfitBountyBonusLevel" (
    "id" TEXT NOT NULL,
    "levelOne" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelTwo" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelThree" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelFour" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelFive" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelSix" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelSeven" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelEight" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelNine" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "levelTen" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nftProfitBountyBonusLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exchangeHistory" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "wallet" TEXT,
    "desc" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exchangeHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "convatHistory" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "wallet" TEXT,
    "desc" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "convatHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "convartAndExchangeSettings" (
    "id" TEXT NOT NULL,
    "exchangeFee" DOUBLE PRECISION DEFAULT 0,
    "exchangeLimit" DOUBLE PRECISION DEFAULT 0,
    "exchangeCooldownPeriodDays" INTEGER NOT NULL DEFAULT 0,
    "convartFee" DOUBLE PRECISION DEFAULT 0,
    "convartLimit" DOUBLE PRECISION DEFAULT 0,
    "convartCooldownPeriodDays" INTEGER DEFAULT 0,
    "nftToDepositFee" DOUBLE PRECISION DEFAULT 0,
    "nftToDepositLimit" DOUBLE PRECISION DEFAULT 0,
    "nftToDepositConvartCooldownPeriodDays" INTEGER DEFAULT 0,
    "userToUserFee" DOUBLE PRECISION DEFAULT 0,
    "userToUserLimit" DOUBLE PRECISION DEFAULT 0,
    "userToUserTransferCooldownPeriodDays" INTEGER DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "convartAndExchangeSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "withdrawSettings" (
    "id" TEXT NOT NULL,
    "withdrawCooldownPeriodDays" INTEGER NOT NULL DEFAULT 0,
    "minAmount" DOUBLE PRECISION DEFAULT 0,
    "maxAmount" DOUBLE PRECISION DEFAULT 0,
    "fee" INTEGER DEFAULT 0,
    "withdrawStatus" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "withdrawSettings_pkey" PRIMARY KEY ("id")
);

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

-- CreateTable
CREATE TABLE "tizaraWithdrowHistory" (
    "id" TEXT NOT NULL,
    "to" TEXT NOT NULL,
    "from" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "userId" TEXT NOT NULL,
    "desc" TEXT,
    "status" BOOLEAN,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tizaraWithdrowHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "paymentId" TEXT,
    "priceAmount" TEXT,
    "payAmount" TEXT,
    "payAmountNum" DOUBLE PRECISION,
    "desc" TEXT,
    "hash" TEXT,
    "userId" TEXT NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nftToDepositWallet" (
    "id" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "fee" DOUBLE PRECISION,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nftToDepositWallet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "depositToDepositWallet" (
    "id" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "fee" DOUBLE PRECISION,
    "userId" TEXT NOT NULL,
    "receiverId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "depositToDepositWallet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "specialRcmSetting" (
    "id" TEXT NOT NULL,
    "withdrawFee" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "limit" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "withdrawCooldownPeriodDays" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "teamDepositAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "downlineUserDepositAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "specialRcmSetting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "announcementPopup" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "targetUserGroup" TEXT,
    "backgroundColor" TEXT,
    "textColor" TEXT,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "announcementPopup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "myWalletToDepositWallets" (
    "id" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "recived" DOUBLE PRECISION NOT NULL,
    "fee" DOUBLE PRECISION,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "myWalletToDepositWallets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "depositWalletWithdraw" (
    "id" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "recived" DOUBLE PRECISION NOT NULL,
    "fee" DOUBLE PRECISION,
    "address" TEXT NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "depositWalletWithdraw_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "image" TEXT,
    "status" "TicketStatus" NOT NULL DEFAULT 'OPEN',
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ticket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticketUpdate" (
    "id" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "image" TEXT,
    "role" "RoleType",
    "ticketId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ticketUpdate_pkey" PRIMARY KEY ("id")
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

-- AddForeignKey
ALTER TABLE "profitBountyHistorys" ADD CONSTRAINT "profitBountyHistorys_bonusId_fkey" FOREIGN KEY ("bonusId") REFERENCES "dailyBonus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "profitBountyHistorys" ADD CONSTRAINT "profitBountyHistorys_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exchangeHistory" ADD CONSTRAINT "exchangeHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "convatHistory" ADD CONSTRAINT "convatHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nftProfitBountyHistorys" ADD CONSTRAINT "nftProfitBountyHistorys_nftDailyRoiHistoryId_fkey" FOREIGN KEY ("nftDailyRoiHistoryId") REFERENCES "nftDailyRoiHistory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nftProfitBountyHistorys" ADD CONSTRAINT "nftProfitBountyHistorys_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tizaraWithdrowHistory" ADD CONSTRAINT "tizaraWithdrowHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nftToDepositWallet" ADD CONSTRAINT "nftToDepositWallet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "depositToDepositWallet" ADD CONSTRAINT "depositToDepositWallet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "depositToDepositWallet" ADD CONSTRAINT "depositToDepositWallet_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "myWalletToDepositWallets" ADD CONSTRAINT "myWalletToDepositWallets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "depositWalletWithdraw" ADD CONSTRAINT "depositWalletWithdraw_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket" ADD CONSTRAINT "ticket_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticketUpdate" ADD CONSTRAINT "ticketUpdate_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "ticket"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticketUpdate" ADD CONSTRAINT "ticketUpdate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
