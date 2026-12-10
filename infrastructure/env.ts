type S3Env = Readonly<{
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  forcePathStyle: boolean;
}>;

type ImageEngine = "sharp" | "cloudflare";

export type CloudflareFluxStrategy = "refine" | "generative";

type CloudflareAiEnv = Readonly<{
  accountId: string;
  apiToken: string;
  model: string;
  timeoutMs: number;
  strategy: CloudflareFluxStrategy;
}>;

export type AppEnv = Readonly<{
  authSecret: string;
  mockUsername: string;
  mockPassword: string;
  logLevel: string;
  storageDir: string;
  s3: S3Env;
  imageEngine: ImageEngine;
  cloudflareAi: CloudflareAiEnv;
}>;

const DEFAULT_CLOUDFLARE_MODEL = "@cf/black-forest-labs/flux-2-klein-4b";
const DEFAULT_CLOUDFLARE_TIMEOUT_MS = 90_000;

function read(name: string, fallback = ""): string {
  const value = process.env[name];
  return value && value.length > 0 ? value : fallback;
}

function readPositiveInteger(name: string, fallback: number): number {
  const raw = read(name);
  if (raw === "") {
    return fallback;
  }

  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${name} must be a positive number.`);
  }
  return Math.round(value);
}

function readImageEngine(accountId: string, apiToken: string): ImageEngine {
  const requested = read("IMAGE_GENERATOR").toLowerCase();

  if (requested === "sharp") {
    return "sharp";
  }
  if (requested === "cloudflare") {
    if (!accountId || !apiToken) {
      throw new Error(
        "IMAGE_GENERATOR=cloudflare requires CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.",
      );
    }
    return "cloudflare";
  }
  if (requested === "") {
    // Auto-detect: the free tier is used as soon as credentials are present,
    // otherwise the deterministic compositor keeps working without any setup.
    return accountId && apiToken ? "cloudflare" : "sharp";
  }

  throw new Error(
    `IMAGE_GENERATOR must be "sharp" or "cloudflare", received "${requested}".`,
  );
}

function readStrategy(): CloudflareFluxStrategy {
  const requested = read("CLOUDFLARE_AI_STRATEGY", "generative").toLowerCase();

  if (requested === "generative" || requested === "refine") {
    return requested;
  }

  throw new Error(
    `CLOUDFLARE_AI_STRATEGY must be "generative" or "refine", received "${requested}".`,
  );
}

export function readEnv(): AppEnv {
  const accountId = read("CLOUDFLARE_ACCOUNT_ID");
  const apiToken = read("CLOUDFLARE_API_TOKEN");

  return {
    authSecret: read("AUTH_SECRET", "scrapgen-local-development-secret"),
    mockUsername: read("MOCK_AUTH_USERNAME", "dony"),
    mockPassword: read("MOCK_AUTH_PASSWORD", "123456"),
    logLevel: read("LOG_LEVEL", "info"),
    storageDir: read("LOCAL_STORAGE_DIR", ".data/uploads"),
    s3: {
      endpoint: read("S3_ENDPOINT"),
      region: read("S3_REGION", "us-east-1"),
      bucket: read("S3_BUCKET"),
      accessKeyId: read("S3_ACCESS_KEY_ID"),
      secretAccessKey: read("S3_SECRET_ACCESS_KEY"),
      forcePathStyle: read("S3_FORCE_PATH_STYLE", "false") === "true",
    },
    imageEngine: readImageEngine(accountId, apiToken),
    cloudflareAi: {
      accountId,
      apiToken,
      model: read("CLOUDFLARE_AI_MODEL", DEFAULT_CLOUDFLARE_MODEL),
      timeoutMs: readPositiveInteger(
        "CLOUDFLARE_AI_TIMEOUT_MS",
        DEFAULT_CLOUDFLARE_TIMEOUT_MS,
      ),
      strategy: readStrategy(),
    },
  };
}
