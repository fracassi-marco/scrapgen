# Scrapgen

Scrapgen is a small SaaS for seamstresses and makers working with scraps. It
keeps a catalog of scrap photos and a catalog of creations (finished projects),
then composes a **scrap study**: an image of the creation where each creation
component (body, closure, base, strap...) is dressed with a chosen scrap.

The MVP uses mock authentication (`dony` / `123456`). The default image
compositor is deterministic and local (Sharp), so no API key is required. It can
optionally be refined by FLUX.2 [klein] on the **Cloudflare Workers AI free
tier**, with automatic fallback to the deterministic output.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript 6
- Tailwind CSS 4 + shadcn-style components (Radix-free primitives)
- Prisma + SQLite (local default) or PostgreSQL (production)
- S3-compatible storage (AWS S3 or MinIO) with a local filesystem fallback
- Sharp for image composition
- Optional FLUX.2 [klein] refinement via Cloudflare Workers AI (free tier)
- pino for JSON logs
- `node:test` for domain and use-case tests

## Architecture

Dependencies point inward:

```
infrastructure  →  usecase  →  domain
```

- `domain/`: pure entities, invariants, ports, and generation planning.
- `usecase/`: application flows; they only know domain ports.
- `infrastructure/`: Prisma repositories, S3/local storage, Sharp compositor,
  sessions, form parsing, and the composition root (`container.ts`).
- `app/`: thin Next.js entry points (pages, route handlers, server actions).
- `components/`: UI, with shadcn-style primitives in `components/ui/`.

Generated images are stored privately and served through
`/api/images/[...key]`, which checks the session and that the key belongs to the
current user.

## Getting started

Requirements: Node 26+. **SQLite is the default local database**, so no
database server is needed. Docker is optional and only used if you prefer
PostgreSQL + MinIO locally.

```bash
cp .env.example .env
npm install
npm run db:deploy
npm run dev
```

The SQLite database is created at `prisma/dev.db` and is gitignored. Uploaded
images go to `LOCAL_STORAGE_DIR` (`.data/uploads`) when `S3_BUCKET` is empty.

Open <http://localhost:3000> and sign in with `dony` / `123456`.

### Using PostgreSQL locally (optional)

PostgreSQL uses a separate schema and migration history:
`prisma/postgres/schema.prisma` and `prisma/postgres/migrations/`. The
`scripts/prisma.mjs` wrapper picks them automatically whenever `DATABASE_URL`
starts with `postgresql://`.

```bash
docker compose up -d
```

Then set in `.env`:

```dotenv
DATABASE_URL="postgresql://scrapgen:scrapgen@localhost:5432/scrapgen?schema=public"
S3_BUCKET="scrapgen"
S3_ENDPOINT="http://localhost:9000"
S3_ACCESS_KEY_ID="scrapgen"
S3_SECRET_ACCESS_KEY="scrapgen-secret"
S3_FORCE_PATH_STYLE="true"
```

Prisma bakes the provider into the generated client, so regenerate it after
switching `DATABASE_URL`:

```bash
npm run db:generate
npm run db:deploy
npm run dev
```

To return to SQLite, set `DATABASE_URL="file:./dev.db"` and run
`npm run db:generate` again.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start:prod` | Generate the client, apply migrations, then start Next.js |
| `npm run typecheck` | TypeScript, no emit |
| `npm run lint` | ESLint (flat config) |
| `npm test` | Node test runner (domain + use cases) |
| `npm run knip` | Dead code / dependency audit |
| `npm run db:generate` | Regenerate Prisma Client for the current provider |
| `npm run db:migrate` | Create/apply a migration in development |
| `npm run db:deploy` | Apply committed migrations |
| `npm run db:studio` | Prisma Studio |

SQLite migrations live in `prisma/migrations/`; PostgreSQL migrations live in
`prisma/postgres/migrations/`. Use `npm run db:generate` after changing the
provider of `DATABASE_URL`.

## Internationalization

The interface is available in English and Italian.

- By default the language follows the browser (`Accept-Language`).
- Each user can override it from **Settings**; the choice is stored in the `user_settings` table (run `npm run db:deploy` to apply the migration).
- Messages live in `infrastructure/i18n/messages/` (`en.ts` is the source of truth, `it.ts` must define the same keys: the compiler enforces it). Domain errors carry a stable `code` and parameters, translated as `error.<code>`.
- To add a language, add it to `SUPPORTED_LOCALES` in `domain/user/locale.ts` and create its message catalog.

## How generation works

1. A creation photo is resized onto a 1200 × 1200 studio canvas.
2. The object is segmented from the background by flood-filling the border colour.
   If the photo does not have a uniform studio background, the scrap falls back
   to the component region instead of guessing.
3. Each creation component has a normalized region (`x`, `y`, `width`,
   `height`). When omitted, components are distributed as horizontal bands.
4. The scrap photo for that component is resized to the region, clipped to the
   object silhouette, masked with rounded corners, and blended over the creation
   (a multiply pass preserves the creation shading, then a soft tint pass
   restores the scrap color).
5. Optionally, the composite is downscaled and sent to FLUX.2 [klein] on
   Workers AI to add drape, folds and cloth texture. The prompt locks the
   geometry and colours; on any API error the deterministic composite is used.
   The model output is re-applied only inside the silhouette, so the background
   cannot be repainted.
6. The result is stored as a JPEG.
7. The generation record snapshots creation and scrap names, so deleting or
   editing catalog entries would not rewrite history.

The compositor is behind the `ImageGenerator` port, so it can be swapped for an
AI image model without touching the domain or use cases.

### Enabling the free-tier AI refinement

1. Create a Cloudflare API token with the **Workers AI** template and copy your
   account ID (see the
   [Workers AI REST docs](https://developers.cloudflare.com/workers-ai/get-started/rest-api/)).
2. Add to `.env`:

   ```dotenv
   IMAGE_GENERATOR="cloudflare"
   CLOUDFLARE_ACCOUNT_ID="your-account-id"
   CLOUDFLARE_API_TOKEN="your-token"
   ```

3. Generate an item. The job log reports either `ai image refinement
   completed` or a warning followed by the deterministic fallback.

The free plan includes 10,000 neurons per day (no credit card). The reference
image is sent to Cloudflare; the model is listed as zero data retention, but
disable it (`IMAGE_GENERATOR="sharp"`) for confidential photos. `IMAGE_GENERATOR`
empty means auto-detect: Cloudflare is used only when both credentials exist.

## Security notes for the MVP

- Authentication is a placeholder. Never reuse this setup with real accounts.
- Set a strong `AUTH_SECRET` in any shared environment.
- Image keys are validated and ownership-checked before reads.
- Uploads are limited to JPEG/PNG/WebP, 8 MB, and validated with Sharp.
- The local filesystem storage is not suitable for multi-instance/serverless
  deployments; use S3 there.

See [DEPLOY.md](./DEPLOY.md) for deployment details.
