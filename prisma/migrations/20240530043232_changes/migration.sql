-- CreateTable
CREATE TABLE "dayliBonus" (
    "id" TEXT NOT NULL,
    "bonusAmount" DOUBLE PRECISION NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dayliBonus_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "dayliBonus" ADD CONSTRAINT "dayliBonus_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
