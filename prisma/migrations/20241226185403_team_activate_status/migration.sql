-- AlterTable
ALTER TABLE "userStakeLogs" ADD COLUMN     "isCheckedForActive" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "isPartOfActiveTeam" BOOLEAN NOT NULL DEFAULT false;
