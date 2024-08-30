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
    "exchangeFee" DOUBLE PRECISION NOT NULL,
    "exchangeCooldownPeriodDays" INTEGER NOT NULL,
    "convartFee" DOUBLE PRECISION NOT NULL,
    "convartCooldownPeriodDays" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "convartAndExchangeSettings_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "exchangeHistory" ADD CONSTRAINT "exchangeHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "convatHistory" ADD CONSTRAINT "convatHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
