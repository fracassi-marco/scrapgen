-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "fabrics" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "description" VARCHAR(600) NOT NULL,
    "color" VARCHAR(80) NOT NULL,
    "imageKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fabrics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patterns" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "description" VARCHAR(600) NOT NULL,
    "imageKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "patterns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pattern_components" (
    "id" TEXT NOT NULL,
    "patternId" TEXT NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "regionX" DOUBLE PRECISION NOT NULL,
    "regionY" DOUBLE PRECISION NOT NULL,
    "regionWidth" DOUBLE PRECISION NOT NULL,
    "regionHeight" DOUBLE PRECISION NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "pattern_components_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "generations" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "patternId" TEXT NOT NULL,
    "patternName" TEXT NOT NULL,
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
    "fabricId" TEXT NOT NULL,
    "fabricName" TEXT NOT NULL,
    "fabricImageKey" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "generation_components_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "fabrics_userId_createdAt_idx" ON "fabrics"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "patterns_userId_createdAt_idx" ON "patterns"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "pattern_components_patternId_position_idx" ON "pattern_components"("patternId", "position");

-- CreateIndex
CREATE INDEX "generations_userId_createdAt_idx" ON "generations"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "generation_components_generationId_position_idx" ON "generation_components"("generationId", "position");

-- AddForeignKey
ALTER TABLE "pattern_components" ADD CONSTRAINT "pattern_components_patternId_fkey" FOREIGN KEY ("patternId") REFERENCES "patterns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "generation_components" ADD CONSTRAINT "generation_components_generationId_fkey" FOREIGN KEY ("generationId") REFERENCES "generations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

