-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "scraps" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "description" VARCHAR(600) NOT NULL,
    "color" VARCHAR(80) NOT NULL,
    "imageKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "scraps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "creations" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "description" VARCHAR(600) NOT NULL,
    "imageKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "creations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "creation_components" (
    "id" TEXT NOT NULL,
    "creationId" TEXT NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "regionX" DOUBLE PRECISION NOT NULL,
    "regionY" DOUBLE PRECISION NOT NULL,
    "regionWidth" DOUBLE PRECISION NOT NULL,
    "regionHeight" DOUBLE PRECISION NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "creation_components_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "generations" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "creationId" TEXT NOT NULL,
    "creationName" TEXT NOT NULL,
    "imageKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "generations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "generation_components" (
    "id" TEXT NOT NULL,
    "generationId" TEXT NOT NULL,
    "componentId" TEXT NOT NULL,
    "componentName" TEXT NOT NULL,
    "scrapId" TEXT NOT NULL,
    "scrapName" TEXT NOT NULL,
    "scrapImageKey" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "generation_components_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "scraps_userId_createdAt_idx" ON "scraps"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "creations_userId_createdAt_idx" ON "creations"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "creation_components_creationId_position_idx" ON "creation_components"("creationId", "position");

-- CreateIndex
CREATE INDEX "generations_userId_createdAt_idx" ON "generations"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "generation_components_generationId_position_idx" ON "generation_components"("generationId", "position");

-- AddForeignKey
ALTER TABLE "creation_components" ADD CONSTRAINT "creation_components_creationId_fkey" FOREIGN KEY ("creationId") REFERENCES "creations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "generation_components" ADD CONSTRAINT "generation_components_generationId_fkey" FOREIGN KEY ("generationId") REFERENCES "generations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

