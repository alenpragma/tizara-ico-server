/*
  Warnings:

  - Added the required column `dailyRoi` to the `nftPurchesHistory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `duration` to the `nftPurchesHistory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `nftPurchesHistory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `price` to the `nftPurchesHistory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `quantity` to the `nftPurchesHistory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `nftPurchesHistory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `nftPurchesHistory` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "nftPurchesHistory" ADD COLUMN     "dailyRoi" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "duration" INTEGER NOT NULL,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "price" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "quantity" INTEGER NOT NULL,
ADD COLUMN     "status" "Status" NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN     "title" TEXT NOT NULL,
ADD COLUMN     "userId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "nftPurchesHistory" ADD CONSTRAINT "nftPurchesHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
