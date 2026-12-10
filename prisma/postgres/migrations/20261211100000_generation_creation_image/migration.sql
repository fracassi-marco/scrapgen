-- AlterTable
ALTER TABLE "generations" ADD COLUMN "creationImageKey" TEXT NOT NULL DEFAULT '';

-- Backfill from the creation photo while the creation still exists
UPDATE "generations" SET "creationImageKey" = COALESCE(
  (SELECT "imageKey" FROM "creations" WHERE "creations"."id" = "generations"."creationId"), '');
