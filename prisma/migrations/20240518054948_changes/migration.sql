/*
  Warnings:

  - You are about to drop the column `toalPrice` on the `buyCoinHistorys` table. All the data in the column will be lost.
  - Added the required column `totalPrice` to the `buyCoinHistorys` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "buyCoinHistorys" DROP COLUMN "toalPrice",
ADD COLUMN     "totalPrice" DOUBLE PRECISION NOT NULL;
