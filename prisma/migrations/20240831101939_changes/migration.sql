-- AlterTable
ALTER TABLE "convartAndExchangeSettings" ALTER COLUMN "exchangeFee" DROP NOT NULL,
ALTER COLUMN "exchangeFee" SET DEFAULT 0,
ALTER COLUMN "exchangeCooldownPeriodDays" SET DEFAULT 0,
ALTER COLUMN "convartFee" DROP NOT NULL,
ALTER COLUMN "convartFee" SET DEFAULT 0,
ALTER COLUMN "convartCooldownPeriodDays" DROP NOT NULL,
ALTER COLUMN "convartCooldownPeriodDays" SET DEFAULT 0,
ALTER COLUMN "convartLimit" DROP NOT NULL,
ALTER COLUMN "convartLimit" SET DEFAULT 0,
ALTER COLUMN "exchangeLimit" DROP NOT NULL,
ALTER COLUMN "exchangeLimit" SET DEFAULT 0;
