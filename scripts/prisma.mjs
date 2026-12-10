#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const prismaCli = require.resolve("prisma/build/index.js");

// Reuse the project .env when present. Railway and other hosts set the
// variables directly, so a missing .env is fine.
try {
  process.loadEnvFile();
} catch (error) {
  if (error?.code !== "ENOENT") {
    throw error;
  }
}

const databaseUrl = process.env.DATABASE_URL ?? "file:./dev.db";
const provider = providerFor(databaseUrl);
const schema =
  provider === "sqlite" ? "prisma/schema.prisma" : "prisma/postgres/schema.prisma";

const result = spawnSync(
  process.execPath,
  [prismaCli, ...process.argv.slice(2), "--schema", schema],
  { env: process.env, stdio: "inherit" },
);

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);

function providerFor(url) {
  if (url.startsWith("file:")) {
    return "sqlite";
  }
  if (/^(postgres|postgresql|prisma\+postgres):\/\//.test(url)) {
    return "postgres";
  }
  throw new Error(
    "Unsupported DATABASE_URL. Use file:... for SQLite or postgresql:// for PostgreSQL.",
  );
}
