-- CreateTable
CREATE TABLE "scraps" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "imageKey" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "creations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "imageKey" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "creation_components" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "creationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "regionX" REAL NOT NULL,
    "regionY" REAL NOT NULL,
    "regionWidth" REAL NOT NULL,
    "regionHeight" REAL NOT NULL,
    "position" INTEGER NOT NULL,
    CONSTRAINT "creation_components_creationId_fkey" FOREIGN KEY ("creationId") REFERENCES "creations" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "generations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "creationId" TEXT NOT NULL,
    "creationName" TEXT NOT NULL,
    "imageKey" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "generation_components" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "generationId" TEXT NOT NULL,
    "componentId" TEXT NOT NULL,
    "componentName" TEXT NOT NULL,
    "scrapId" TEXT NOT NULL,
    "scrapName" TEXT NOT NULL,
    "scrapImageKey" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    CONSTRAINT "generation_components_generationId_fkey" FOREIGN KEY ("generationId") REFERENCES "generations" ("id") ON DELETE CASCADE ON UPDATE CASCADE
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
