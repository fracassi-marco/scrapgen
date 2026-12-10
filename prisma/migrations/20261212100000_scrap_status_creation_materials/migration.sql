-- AlterTable
ALTER TABLE "scraps" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'available';

-- CreateTable
CREATE TABLE "creation_materials" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "creationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "quantity" REAL NOT NULL,
    "unit" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    CONSTRAINT "creation_materials_creationId_fkey" FOREIGN KEY ("creationId") REFERENCES "creations" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "creation_materials_creationId_position_idx" ON "creation_materials"("creationId", "position");
