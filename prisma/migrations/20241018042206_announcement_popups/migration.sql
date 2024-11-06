-- AlterTable
ALTER TABLE "users" ADD COLUMN     "specialRcmAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "AnnouncementPopup" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "targetUserGroup" TEXT,
    "backgroundColor" TEXT,
    "textColor" TEXT,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnnouncementPopup_pkey" PRIMARY KEY ("id")
);
