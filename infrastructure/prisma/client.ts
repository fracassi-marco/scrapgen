import { PrismaClient } from "@prisma/client";

// The global object keeps a single Prisma client alive across Next.js hot reloads.
const globalForPrisma = globalThis as unknown as {
  scrapgenPrisma?: PrismaClient;
};

export function getPrismaClient(): PrismaClient {
  if (!globalForPrisma.scrapgenPrisma) {
    globalForPrisma.scrapgenPrisma = new PrismaClient();
  }
  return globalForPrisma.scrapgenPrisma;
}
