import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "../../domain/auth/credentials.ts";
import { readEnv } from "../env.ts";
import { getPrismaClient } from "../prisma/client.ts";

const DEFAULT_SECRET = "scrapgen-local-development-secret";

function databaseProvider(): "sqlite" | "postgresql" {
  return (process.env.DATABASE_URL ?? "file:./dev.db").startsWith("file:")
    ? "sqlite"
    : "postgresql";
}

function createAuth() {
  const { authSecret, authUrl } = readEnv();
  if (process.env.NODE_ENV === "production" && authSecret === DEFAULT_SECRET) {
    throw new Error("AUTH_SECRET must be set to a strong random value in production.");
  }

  return betterAuth({
    secret: authSecret,
    baseURL: authUrl,
    database: prismaAdapter(getPrismaClient(), { provider: databaseProvider() }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: PASSWORD_MIN_LENGTH,
      maxPasswordLength: PASSWORD_MAX_LENGTH,
    },
    plugins: [
      // Must stay last: lets server actions set/clear the session cookie.
      nextCookies(),
    ],
  });
}

type Auth = ReturnType<typeof createAuth>;

// Single instance kept across Next.js hot reloads.
const globalForAuth = globalThis as unknown as { scrapgenAuth?: Auth };

export function getAuth(): Auth {
  if (!globalForAuth.scrapgenAuth) {
    globalForAuth.scrapgenAuth = createAuth();
  }
  return globalForAuth.scrapgenAuth;
}
