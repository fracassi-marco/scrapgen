-- CreateTable
CREATE TABLE "user_settings" (
    "userId" TEXT NOT NULL,
    "language" VARCHAR(16) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_settings_pkey" PRIMARY KEY ("userId")
);
