-- AlterTable
ALTER TABLE "convartAndExchangeSettings" ADD COLUMN     "nftToDepositConvartCooldownPeriodDays" INTEGER DEFAULT 0,
ADD COLUMN     "nftToDepositFee" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN     "nftToDepositLimit" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN     "userToUserFee" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN     "userToUserLimit" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN     "userToUserTransferCooldownPeriodDays" INTEGER DEFAULT 0;

-- AlterTable
ALTER TABLE "payments" ADD COLUMN     "payAmountNum" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "isSpecialRcm" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "wallets" ADD COLUMN     "rcmWallet" DOUBLE PRECISION NOT NULL DEFAULT 0;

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

-- AddForeignKey
ALTER TABLE "nftToDepositWallet" ADD CONSTRAINT "nftToDepositWallet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "depositToDepositWallet" ADD CONSTRAINT "depositToDepositWallet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
