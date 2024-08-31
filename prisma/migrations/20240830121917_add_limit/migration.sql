/*
  Warnings:

  - Added the required column `convartLimit` to the `convartAndExchangeSettings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `exchangeLimit` to the `convartAndExchangeSettings` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "convartAndExchangeSettings" ADD COLUMN     "convartLimit" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "exchangeLimit" DOUBLE PRECISION NOT NULL;
