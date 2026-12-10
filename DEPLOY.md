# Deploying Scrapgen

The app is a standard Next.js server with S3-compatible object storage and
either PostgreSQL (recommended for production) or SQLite. `railway.toml` builds
with Nixpacks and runs `npm run start:prod`, which applies Prisma migrations
before starting Next.js.

`scripts/prisma.mjs` selects the schema from `DATABASE_URL`:

- `file:...` → SQLite (`prisma/schema.prisma`, `prisma/migrations/`)
- `postgresql://...` → PostgreSQL (`prisma/postgres/schema.prisma`,
  `prisma/postgres/migrations/`)

The same wrapper is used by `postinstall`, the `db:*` scripts, and
`start:prod`, so each environment generates the matching Prisma Client.

## Required environment variables

| Variable | Example / notes |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (recommended), e.g. Railway Postgres. `file:...` switches to SQLite |
| `AUTH_SECRET` | Long random string; used to sign the session cookie |
| `MOCK_AUTH_USERNAME` | `dony` |
| `MOCK_AUTH_PASSWORD` | `123456` (placeholder only) |
| `LOG_LEVEL` | `info` |
| `S3_BUCKET` | Bucket name. Required in production (local disk is ephemeral) |
| `S3_ENDPOINT` | Empty for AWS S3, or the Railway bucket endpoint |
| `S3_REGION` | `us-east-1` or the bucket region |
| `S3_ACCESS_KEY_ID` | Bucket access key |
| `S3_SECRET_ACCESS_KEY` | Bucket secret |
| `S3_FORCE_PATH_STYLE` | `true` for MinIO-style endpoints, otherwise `false` |
| `LOCAL_STORAGE_DIR` | Only used when `S3_BUCKET` is empty (local development) |
| `IMAGE_GENERATOR` | `sharp`, `cloudflare`, or empty for auto-detect (see below) |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID, needed for the Workers AI free tier |
| `CLOUDFLARE_API_TOKEN` | Token with the *Workers AI* template |
| `CLOUDFLARE_AI_MODEL` | `@cf/black-forest-labs/flux-2-klein-4b` |
| `CLOUDFLARE_AI_TIMEOUT_MS` | `90000` |
| `CLOUDFLARE_AI_STRATEGY` | `generative` (model applies the fabrics) or `refine` |

## Optional AI generation (free tier)

`SharpImageGenerator` is the default and needs no configuration. The optional
`CloudflareFluxImageGenerator` calls FLUX.2 [klein] on **Cloudflare Workers AI**
and rebuilds the legend locally. Two strategies are available:

- `generative` (default): the model receives the untouched object photo as
  image 0 and one fabric per component as images 1..3, then applies the fabrics
  itself. This is the closest to a real try-on: it can wrap the cloth around the
  object instead of only texturing an existing patch.
- `refine`: the deterministic composite is sent as the only reference and the
  model adds drape and texture. More predictable, but the flat-patch look can
  survive. Selections with more than three components automatically use it.

- The free tier gives 10,000 neurons per day with no credit card; new accounts
  are enough for a few dozen studies per day.
- Set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` to enable it. With
  `IMAGE_GENERATOR=""` the app switches to Cloudflare automatically when both
  are present; `IMAGE_GENERATOR=sharp` forces the offline compositor.
- Any failure (quota, timeout, invalid response) logs a warning and falls back
  to the deterministic composite, so generation never fails because of the API.
- The model is text-and-image editing, not a person/garment try-on. The prompt
  asks it to preserve silhouette, seams and colours; its output is re-applied
  inside the segmented silhouette, so the photographed background stays
  untouched.
- Privacy: the 480×480 references (pattern photo and fabric swatches) leave the
  server. Cloudflare lists this model as zero data retention; still, do not
  enable it if the workshop photos are confidential.

Never commit `.env` or real secrets. The placeholder credentials are part of the
MVP brief; replace the `Authenticator` adapter before exposing real accounts.

SQLite works for a single-instance deployment, but Railway containers have
ephemeral disks. If you choose SQLite there, mount a persistent volume for the
database file. PostgreSQL is the safer production choice.

## Railway

1. Create a PostgreSQL service and a bucket service.
2. Create the web service from this repository.
3. Add the variables above to the web service.
4. Railway uses `railway.toml`:
   - build: `npm run build`
   - start: `npm run start:prod` (provider-aware generate + `migrate deploy` + `next start`)
   - healthcheck: `/api/health`
5. Deploy. With a PostgreSQL `DATABASE_URL`, the first deploy applies
   `prisma/postgres/migrations/20261210120000_init`.

If you prefer a Docker image, build the Next.js app normally and set the same
variables. The local stack in `docker-compose.yml` maps to the same services
(PostgreSQL 17 and MinIO) and uses the credentials documented in `.env.example`.

## Local mirror of the deployed services

`docker-compose.yml` is optional: local development uses SQLite by default. The
compose stack starts:

- PostgreSQL on `localhost:5432` (`scrapgen` / `scrapgen`), for production parity
- MinIO on `localhost:9000` (console on `:9001`)
- A one-shot `minio-init` container that creates the `scrapgen` bucket

To use the compose PostgreSQL, set its `DATABASE_URL` in `.env` and run
`npm run db:generate` before starting the app (see README).

Keep `.env.example`, `docker-compose.yml`, and `railway.toml` in sync whenever
you add or rename a variable, service, or build/start command.

## Storage caveats

- `LOCAL_STORAGE_DIR` is for development only. Railway containers have ephemeral
  disks; images would disappear on redeploy.
- In production, set `S3_BUCKET` and the related `S3_*` variables.
- Images are served through the app (not directly from the bucket), so the
  bucket can remain private. The route enforces the session and key ownership.
