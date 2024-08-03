/*
  Warnings:

  - You are about to drop the column `dailyRoi` on the `nftPurchesHistory` table. All the data in the column will be lost.
  - Added the required column `monthlyRoi` to the `nftPurchesHistory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `totalRoi` to the `nftPurchesHistory` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "nftPurchesHistory" DROP COLUMN "dailyRoi",
ADD COLUMN     "monthlyRoi" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "totalRoi" DOUBLE PRECISION NOT NULL;
