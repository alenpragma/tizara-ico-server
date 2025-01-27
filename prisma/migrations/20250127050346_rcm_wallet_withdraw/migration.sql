-- CreateTable
CREATE TABLE "rcmWalletWithdraw" (
    "id" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "recived" DOUBLE PRECISION NOT NULL,
    "fee" DOUBLE PRECISION,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rcmWalletWithdraw_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "rcmWalletWithdraw" ADD CONSTRAINT "rcmWalletWithdraw_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
