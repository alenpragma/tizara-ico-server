-- AlterTable
ALTER TABLE "ticket" ADD COLUMN     "image" TEXT;

-- AlterTable
ALTER TABLE "ticketUpdate" ADD COLUMN     "image" TEXT,
ADD COLUMN     "role" "RoleType";
