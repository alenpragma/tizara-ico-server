/*
  Warnings:

  - Changed the type of `coinPrice` on the `generalSettings` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "generalSettings" DROP COLUMN "coinPrice",
ADD COLUMN     "coinPrice" DOUBLE PRECISION NOT NULL;
