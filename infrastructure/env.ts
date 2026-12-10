type S3Env = Readonly<{
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  forcePathStyle: boolean;
}>;

type CloudflareAiEnv = Readonly<{
  accountId: string;
  apiToken: string;
  model: string;
  timeoutMs: number;
}>;

export type AppEnv = Readonly<{
  authSecret: string;
  mockUsername: string;
  mockPassword: string;
  logLevel: string;
  storageDir: string;
  s3: S3Env;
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

export function readEnv(): AppEnv {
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
    cloudflareAi: {
      accountId: read("CLOUDFLARE_ACCOUNT_ID"),
      apiToken: read("CLOUDFLARE_API_TOKEN"),
      model: read("CLOUDFLARE_AI_MODEL", DEFAULT_CLOUDFLARE_MODEL),
      timeoutMs: readPositiveInteger(
        "CLOUDFLARE_AI_TIMEOUT_MS",
        DEFAULT_CLOUDFLARE_TIMEOUT_MS,
      ),
    },
  };
}
