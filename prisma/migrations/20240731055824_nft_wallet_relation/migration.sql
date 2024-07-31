/*
  Warnings:

  - A unique constraint covering the columns `[userId]` on the table `nftWallet` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `userId` to the `nftWallet` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "nftWallet" ADD COLUMN     "userId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "nftWallet_userId_key" ON "nftWallet"("userId");

-- AddForeignKey
ALTER TABLE "nftWallet" ADD CONSTRAINT "nftWallet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
