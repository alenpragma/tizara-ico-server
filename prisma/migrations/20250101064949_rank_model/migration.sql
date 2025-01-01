-- CreateTable
CREATE TABLE "rankEarnedUsers" (
    "id" TEXT NOT NULL,
    "bonus" DOUBLE PRECISION NOT NULL,
    "desc" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rankEarnedUsers_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "rankEarnedUsers" ADD CONSTRAINT "rankEarnedUsers_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
