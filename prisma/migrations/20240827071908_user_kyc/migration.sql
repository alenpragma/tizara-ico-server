-- AlterTable
ALTER TABLE "users" ADD COLUMN     "isBackNidPassVerifyed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isFronNidPassVerifyed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isKycVerifyed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isPhoneVerifyed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isProfileVerifyed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "message" TEXT,
ADD COLUMN     "nidPassFront" TEXT,
ADD COLUMN     "nidPassback" TEXT;
