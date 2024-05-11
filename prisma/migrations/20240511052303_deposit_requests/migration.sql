-- CreateEnum
CREATE TYPE "DepositRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECT');

-- CreateTable
CREATE TABLE "depositRequests" (
    "id" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "TrxId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "depositMethodId" TEXT NOT NULL,
    "status" "DepositRequestStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "depositRequests_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "depositRequests" ADD CONSTRAINT "depositRequests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "depositRequests" ADD CONSTRAINT "depositRequests_depositMethodId_fkey" FOREIGN KEY ("depositMethodId") REFERENCES "depositMethods"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
