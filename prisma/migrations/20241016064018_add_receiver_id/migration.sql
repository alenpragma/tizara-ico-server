/*
  Warnings:

  - Added the required column `receiverId` to the `depositToDepositWallet` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "depositToDepositWallet" ADD COLUMN     "receiverId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "depositToDepositWallet" ADD CONSTRAINT "depositToDepositWallet_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
