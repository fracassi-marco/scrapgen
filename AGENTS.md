# AGENTS.md

Guidelines for anyone working on this repository (humans and AI agents).

## Hexagonal architecture

Code is organized in three layers. Dependencies always point **inward**:

```
infrastructure  →  usecase  →  domain
```

- **domain**: entities, value objects, business rules, and *ports* (interfaces for repositories and external services). Pure TypeScript: no imports from Next.js, React, Prisma, AWS SDK, pino, or any other infrastructure library.
- **usecase**: orchestrate the domain to implement application use cases. They depend only on the domain and on ports, never on concrete implementations (dependencies are injected).
- **infrastructure**: adapters implementing the ports (Prisma/PostgreSQL, S3, logger, ...) and the composition root. Entry points also live here: route handlers, server actions, and Next.js pages that call usecases.

Rules:
- The domain never imports from usecase or infrastructure; usecases never import from infrastructure.
- Prisma objects never leave infrastructure: repositories return domain entities/types.
- External input is validated (zod) at the boundaries (infrastructure); the domain protects its own invariants.

## Logging

- Use **pino** with **JSON** output. No `console.log` in application code.
- There is a single logger instance, configured in infrastructure. The domain does not log; usecases receive the logger as a dependency (port).
- Use structured logs: `logger.info({ partId, userId }, "part created")` — data in the object, short constant message.
- Levels: `error` for unexpected failures, `warn` for handled anomalies, `info` for business events, `debug` for diagnostics.
- Never log secrets, tokens, or personal data.

## UI/UX

- Use **shadcn** components whenever possible (`npx shadcn@latest add <component>`) before writing custom components.
- Style with Tailwind and the existing utilities (`cn`, `cva`). Components live in `components/`, shadcn primitives in `components/ui/`.

## Railway, Docker Compose, and environment variables

Any change to the Railway configuration (services, variables, build/start commands, database, storage) must be mirrored **in the same change** in:

- `docker-compose.yml` (equivalent local environment);
- `.env.example` (every added/renamed/removed variable, with a non-sensitive example value).

Update `DEPLOY.md` if the deploy procedure changes. Never commit `.env` or real secrets.

## Testing and TDD

- **Domain** and **usecase** code is written with **TDD**: write the failing test first (red), then the minimal implementation (green), then refactor.
- Tests live in the root **`__tests__/`** folder, mirroring the code structure (`__tests__/domain/...`, `__tests__/usecase/...`).
- Use Node 26's built-in testing modules: `node:test` and `node:assert/strict` (no Jest/Vitest).
- Test usecases with in-memory fakes of the ports; no database or network in domain/usecase tests.

## Code quality and TypeScript

- **Never use `any`**: always type everything explicitly. If a type is unknown, use `unknown` and narrow it (type guards, zod). No `@ts-ignore` or forced casts without a justifying comment.
- Prefer precise types (unions, literal types, `readonly`) and infer types from zod/Prisma instead of duplicating them.

## Definition of done

After every implementation, the agent must **always** run, and get passing:

```bash
npm run typecheck
npm run lint
npm test
npm run knip
```

`knip` detects unused files, exports, and dependencies: remove dead code it reports instead of silencing it, and add to the knip config only genuine false positives.

If a command fails, fix the issue and re-run. In the final report, state the real outcome of each command (and say so if any was not run).

## Repository layout

- `domain/`, `usecase/`: pure code, relative imports with the `.ts` extension (so Node can run them in tests); ESLint (`no-restricted-imports`) enforces the dependency rules above.
- `infrastructure/`: adapters (`prisma/`, `s3/`, `logger.ts`), form parsing (`part-form.ts`) and the composition root (`container.ts`).
- `app/`: Next.js routing directory (must stay at the root); it is part of the infrastructure layer and only contains thin entry points that call `useCases` from `infrastructure/container`.
- ESLint runs `typescript-eslint` on the TS 6 API (`@typescript/typescript6`) because it does not support TS 7 yet; see `eslint.config.mjs`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
