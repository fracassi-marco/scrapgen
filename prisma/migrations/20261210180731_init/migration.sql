-- CreateTable
CREATE TABLE "fabrics" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "imageKey" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "patterns" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "imageKey" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "pattern_components" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "patternId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "regionX" REAL NOT NULL,
    "regionY" REAL NOT NULL,
    "regionWidth" REAL NOT NULL,
    "regionHeight" REAL NOT NULL,
    "position" INTEGER NOT NULL,
    CONSTRAINT "pattern_components_patternId_fkey" FOREIGN KEY ("patternId") REFERENCES "patterns" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "generations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "patternId" TEXT NOT NULL,
    "patternName" TEXT NOT NULL,
    "imageKey" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "generation_components" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "generationId" TEXT NOT NULL,
    "componentId" TEXT NOT NULL,
    "componentName" TEXT NOT NULL,
    "fabricId" TEXT NOT NULL,
    "fabricName" TEXT NOT NULL,
    "fabricImageKey" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    CONSTRAINT "generation_components_generationId_fkey" FOREIGN KEY ("generationId") REFERENCES "generations" ("id") ON DELETE CASCADE ON UPDATE CASCADE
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
