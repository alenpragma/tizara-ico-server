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

-- AddForeignKey
ALTER TABLE "myWalletToDepositWallets" ADD CONSTRAINT "myWalletToDepositWallets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "depositWalletWithdraw" ADD CONSTRAINT "depositWalletWithdraw_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
