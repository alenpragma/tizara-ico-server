/*
  Warnings:

  - The `duration` column on the `nft` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "nft" DROP COLUMN "duration",
ADD COLUMN     "duration" INTEGER;
