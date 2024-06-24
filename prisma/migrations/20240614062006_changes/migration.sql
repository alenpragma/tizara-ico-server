/*
  Warnings:

  - You are about to drop the column `leveTwo` on the `rcmSetting` table. All the data in the column will be lost.
  - Added the required column `levelTwo` to the `rcmSetting` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "rcmSetting" DROP COLUMN "leveTwo",
ADD COLUMN     "levelTwo" INTEGER NOT NULL,
ALTER COLUMN "levelOne" DROP DEFAULT,
ALTER COLUMN "levelThree" DROP DEFAULT;
