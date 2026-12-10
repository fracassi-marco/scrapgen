-- AlterTable
ALTER TABLE "scraps" ADD COLUMN "status" VARCHAR(16) NOT NULL DEFAULT 'available';

-- CreateTable
CREATE TABLE "creation_materials" (
    "id" TEXT NOT NULL,
    "creationId" TEXT NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "unit" VARCHAR(8) NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "creation_materials_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "creation_materials_creationId_position_idx" ON "creation_materials"("creationId", "position");

-- AddForeignKey
ALTER TABLE "creation_materials" ADD CONSTRAINT "creation_materials_creationId_fkey" FOREIGN KEY ("creationId") REFERENCES "creations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
