/*
  Warnings:

  - Made the column `orderId` on table `payments` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "payments" ALTER COLUMN "paymentId" DROP NOT NULL,
ALTER COLUMN "orderId" SET NOT NULL;
