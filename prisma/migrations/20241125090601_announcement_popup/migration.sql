/*
  Warnings:

  - You are about to drop the `AnnouncementPopup` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "AnnouncementPopup";

-- CreateTable
CREATE TABLE "announcementPopup" (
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

    CONSTRAINT "announcementPopup_pkey" PRIMARY KEY ("id")
);
