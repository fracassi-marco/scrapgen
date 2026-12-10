-- Components are now described in words instead of a rectangle on the photo.
ALTER TABLE "creation_components" ADD COLUMN "location" VARCHAR(160) NOT NULL DEFAULT '';
ALTER TABLE "creation_components" DROP COLUMN "regionX";
ALTER TABLE "creation_components" DROP COLUMN "regionY";
ALTER TABLE "creation_components" DROP COLUMN "regionWidth";
ALTER TABLE "creation_components" DROP COLUMN "regionHeight";
