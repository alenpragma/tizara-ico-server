-- CreateEnum
CREATE TYPE "KycStatus" AS ENUM ('PENDING', 'APPROVE', 'REJECT');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "kycStatus" "KycStatus";
