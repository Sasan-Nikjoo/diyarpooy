# Diyarpooy | دیارپوی

Bilingual Iran travel discovery and private itinerary planning platform.

Project: **TDP-001** | Target: **v1.0 MVP** | Documentation handoff: **1.0** | App version: **0.2.0** (M1 + M2 complete; content published locally; not publicly released)

Diyarpooy is a portfolio/learning project: a public Persian/English catalog of
reviewed places in Iran, paired with a private personal trip planner and a
curated admin workflow. It is **not** a booking, payment, advertising or public
review platform.

> The documentation version and the application release version are different.
> The application has not been deployed or released.

---

## Current status - M1 + M2 complete; content published locally

| Item | Status |
|---|---|
| Application version | `0.2.0` - M1 + M2 complete; not a public release |
| M1 public catalog vertical slice | Local implementation complete |
| M1/M2 local gates | lint, typecheck, 10 unit tests, 20 PostgreSQL integration tests, build, 5 E2E tests |
| GitHub Actions | Checks passed on merged PRs; `main-protection` active |
| M2 auth API + web | Local implementation complete |
| `main` ruleset | ✅ Active: PR required, status checks required, force-push blocked, deletion restricted |
| Public deployment | ❌ Not performed |
| M2 admin API + UI | Draft/publish, media storage, admin pages and admin E2E complete locally |
| M2 content pack | Published locally: 5 places, 2 destinations, 1 category; 7 licensed images attached |

M1 evidence: [docs/09-delivery/m1-report.md](docs/09-delivery/m1-report.md)
Repository status: [docs/00-project-status.md](docs/00-project-status.md)
Backlog: [docs/09-delivery/backlog.md](docs/09-delivery/backlog.md)

No paid resource, domain purchase, account creation or public deployment has
been performed. Content currently in the database is **demo fixture data** and
must not be published as reviewed travel content.

---

## What works today

- Public catalog read API backed by PostgreSQL and Prisma.
- Persian and English public pages with RTL/LTR layout.
- Home, destinations list, destination detail, explore/search, place detail.
- Basic search, destination/category filters and pagination.
- Published-only queries; a draft-only record is excluded from public results.
- Auth API: registration, email verification, login/logout, password recovery, opaque sessions, CSRF/Origin checks and rate limits.
- Auth web pages: login, register, email verification, forgot/reset password and auth-aware header.
- Admin catalog/media API: private MinIO storage, sharp WebP transcode, draft/publish/unpublish, If-Match revisions and public media gating.
- Admin UI: bilingual catalog lists, draft creation, shared fa/en editor, source and media management, publish/unpublish and authenticated previews.
- Ravagh Pro variable typeface (owner-licensed, self-hosted from an untracked WOFF2; fallback stack keeps builds working without it).
- Content pack workflow: five sourced bilingual place drafts, review checklist, approval provenance and gated publication.
- Argon2id password hashing; admin bootstrap CLI and admin role guard.
- Health endpoints for process and database readiness.
- Local PostgreSQL, MinIO, Mailpit and Caddy services via Docker Compose.
- PostgreSQL integration tests for catalog, auth and admin/media, plus Playwright public/auth E2E.
- GitHub Actions quality and E2E workflows.

### Implemented API routes

```text
GET  /api/v1/health/live
GET  /api/v1/health/ready
GET  /api/v1/destinations
GET  /api/v1/destinations/:slug
GET  /api/v1/places
GET  /api/v1/places/:slug
GET  /api/v1/categories

GET  /api/v1/auth/csrf
POST /api/v1/auth/register
POST /api/v1/auth/resend-verification
POST /api/v1/auth/verify-email
POST /api/v1/auth/login
POST /api/v1/auth/forgot-password
POST /api/v1/auth/reset-password
POST /api/v1/auth/logout
GET  /api/v1/me

GET  /api/v1/media/:mediaId

GET  /api/v1/admin/catalog
POST /api/v1/admin/catalog
GET  /api/v1/admin/catalog/:catalogId
PATCH /api/v1/admin/catalog/:catalogId
POST /api/v1/admin/catalog/:catalogId/publish
POST /api/v1/admin/catalog/:catalogId/unpublish

GET  /api/v1/admin/media
POST /api/v1/admin/media
GET  /api/v1/admin/media/:mediaId
```

Auth web pages and the admin UI are implemented. Reviewed production content
remains the next M2 work; the admin UI currently manages demo fixture data.

Runtime Swagger UI: `http://localhost:3001/api/v1/docs`
Runtime OpenAPI JSON: `http://localhost:3001/api/v1/docs-json`

The canonical target contract remains
[docs/06-architecture/openapi.json](docs/06-architecture/openapi.json); runtime
Swagger describes only implemented routes.

### Implemented web routes

```text
/fa
/en
/fa/explore
/en/explore
/fa/destinations
/en/destinations
/fa/destinations/:slug
/en/destinations/:slug
/fa/places/:slug
/en/places/:slug

/fa/login
/en/login
/fa/register
/en/register
/fa/verify-email
/en/verify-email
/fa/forgot-password
/en/forgot-password
/fa/reset-password
/en/reset-password
/fa/privacy
/en/privacy

/fa/admin
/en/admin
/fa/admin/destinations
/en/admin/destinations
/fa/admin/places
/en/admin/places
/fa/admin/categories
/en/admin/categories
/fa/admin/media
/en/admin/media
/fa/admin/:kind/new
/fa/admin/:kind/:id
/en/admin/:kind/new
/en/admin/:kind/:id
```

---

## Quick start

### Prerequisites

- **Node.js**: not required system-wide at the exact version. `.npmrc` sets
  `use-node-version=22.24.0`, so pnpm downloads and uses Node 22.24.0 for this
  project only. System Node may remain 25.x for other projects.
- **pnpm 10.34.9**: `packageManager` pins it. Use Corepack or install it
  globally if your shell does not switch automatically.
- **Docker Desktop** with Compose (Windows: WSL2 enabled).
- **Git**.
- Local E2E optionally uses installed Google Chrome. CI uses Playwright
  Chromium.

### Setup

```powershell
git clone https://github.com/Sasan-Nikjoo/diyarpooy.git
cd diyarpooy

Copy-Item .env.example .env

docker compose up -d postgres minio minio-init mailpit caddy
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed:demo

pnpm dev
```

Open:

```text
http://localhost:3000/fa
http://localhost:3000/en
```

Useful local endpoints:

| Service | URL |
|---|---|
| Caddy public origin | `http://localhost:3000` |
| Next.js dev server | `http://localhost:3002` |
| NestJS API | `http://localhost:3001` |
| API health | `http://localhost:3001/api/v1/health/ready` |
| Mailpit UI | `http://localhost:8025` |
| Mailpit SMTP | `localhost:3525` |
| MinIO API | `http://localhost:9000` |
| MinIO console | `http://localhost:9001` |
| PostgreSQL | `localhost:5432` |

`pnpm dev` runs Next.js on `3002` and NestJS on `3001`; Caddy on `3000` provides
the same-origin browser entry point. You can also open `http://localhost:3002/fa`
directly; Next rewrites `/api/v1/*` to the API for local development.

### Admin access

Add a local bootstrap administrator to `.env`:

```dotenv
ADMIN_EMAIL=you@example.test
ADMIN_PASSWORD=change-this-local-password
ADMIN_DISPLAY_NAME=Diyarpooy Admin
ADMIN_LOCALE=fa
```

`ADMIN_PASSWORD` must be 12–128 characters. Then run:

```powershell
pnpm admin:bootstrap
```

The command creates or updates that account, marks it verified and revokes its
old sessions. Sign in and open `http://localhost:3000/fa/admin` or
`http://localhost:3000/en/admin`.

- **Change password:** edit `ADMIN_PASSWORD`, run `pnpm admin:bootstrap`, sign in
  again.
- **Add another admin:** change `ADMIN_EMAIL`/`ADMIN_PASSWORD` and run the command
  again; repeat per account.
- **Session limits:** `ADMIN_SESSION_IDLE_MINUTES` and
  `ADMIN_SESSION_ABSOLUTE_HOURS`.

There is no default administrator and no admin management UI. `.env` is
gitignored; never commit it or reuse local credentials in staging/production.
Full instructions and troubleshooting:
[docs/08-delivery/local-admin-access.md](docs/08-delivery/local-admin-access.md).

The admin area manages draft/published catalog versions and the private media
library; it is not exposed to non-admin accounts.

### M2 content pack

```text
content/m2/catalog.json        # 5 places + 2 destinations + 1 category, fa/en
content/m2/review-checklist.md # owner checks before approval
content/m2/media/README.md     # media rights and upload rules
content/m2/media/candidates.md # recommended Commons files, licences, alt text
```

```powershell
pnpm content:import
pnpm content:status
```

The pack is approved and published locally as of 2026-12-12. The import only
writes drafts; publication requires the owner to verify every source, upload
licensed media, run `pnpm content:approve -- --reviewer "Name"` and then
`pnpm content:publish`. The publisher refuses unapproved content, non-ISO source
dates and missing media. Evidence:
[docs/09-delivery/m2-completion-report.md](docs/09-delivery/m2-completion-report.md).

Commons media candidates for all seven records are listed in
`content/m2/media/candidates.md`. They are suggestions only; download, licence
check and upload remain manual.

### Typography

The web app uses **Ravagh Pro** (commercial, purchased by the owner from
fontiran.com). Place the licensed variable font at:

```text
apps/web/public/fonts/ravagh/RavaghVF.woff2
```

The file and licence PDFs are gitignored: the repository is public and the font
licence forbids redistribution. Without the file the app falls back to Inter /
Vazirmatn / system fonts and still builds. See
[apps/web/public/fonts/ravagh/README.md](apps/web/public/fonts/ravagh/README.md)
for installation, deployment and licence limits.

### Stop

```powershell
docker compose down
```

`docker compose down -v` also deletes the local database and object-store
volumes. That is destructive local data loss; use it only intentionally.

---

## Repository layout

```text
diyarpooy/
  AGENTS.md README.md CHANGELOG.md HANDOFF-VERIFICATION.md
  apps/
    api/                    # NestJS API, Prisma schema/migrations, seed, tests
    web/                    # Next.js App Router fa/en public catalog
  packages/
    contracts/              # shared locale/catalog types and search normalization
    config/                 # shared TypeScript base configuration
  infra/
    compose/                # local PostgreSQL + MinIO + Mailpit + Caddy
    proxy/                  # Caddy same-origin proxy
  scripts/                  # operational scripts (seed/import/backup/smoke planned)
  tests/e2e/                # Playwright tests
  docs/                     # requirements, architecture, UX, delivery and evidence
  reference/                # POC-01 archive, disposable spike only
  .github/workflows/        # CI
  compose.yaml
  package.json
  pnpm-workspace.yaml
  pnpm-lock.yaml
  .env.example
```

`apps/web/AGENTS.md` is generated by Next.js 16's agent guidance feature and is
committed to keep the working tree clean.

---

## Technology stack

### Runtime and tooling

| Tool | Version | Role |
|---|---|---|
| Node.js | 22.24.0 | Project-local runtime managed by pnpm |
| pnpm | 10.34.9 | Package manager and workspace runner |
| TypeScript | 5.9.3 | Language for web, API and tooling |
| ESLint | 9.39.5 | Linting |
| `@eslint/js` | 9.39.5 | ESLint recommended config |
| `typescript-eslint` | 8.75.0 | TypeScript ESLint rules |
| Prettier | 3.10.2 | Formatting configuration |
| `dotenv-cli` | 11.1.0 | Load root `.env` for Prisma/seed scripts |
| `globals` | 16.5.0 | ESLint environment globals |
| `@types/node` | 22.20.7 | Node types |
| `@playwright/test` | 1.65.2 | Browser E2E tests |

### Web application (`apps/web`)

| Package | Version | Role |
|---|---|---|
| `next` | 16.5.1 | App Router, `proxy.ts` locale routing, Turbopack |
| `react` | 19.3.1 | UI runtime |
| `react-dom` | 19.3.1 | DOM renderer |
| `next-intl` | 4.17.1 | fa/en routing, messages, locale context |
| `tailwindcss` | 4.3.5 | CSS utility framework |
| `@tailwindcss/postcss` | 4.3.5 | Tailwind 4 PostCSS integration |
| `postcss` | 8.5.34 | CSS pipeline |
| `@diyarpooy/contracts` | workspace | Shared locale/catalog types |
| `@types/react` | 19.3.3 | React types |
| `@types/react-dom` | 19.3.0 | React DOM types |

The public pages use Server Components and `cache: 'no-store'` for mutable
catalog data. Browser queries use same-origin `/api/v1`; server-side fetches use
`API_INTERNAL_URL`.

### API application (`apps/api`)

| Package | Version | Role |
|---|---|---|
| `@nestjs/core` | 11.2.12 | Nest application core |
| `@nestjs/common` | 11.2.12 | Controllers, guards, filters, DI |
| `@nestjs/platform-express` | 11.2.12 | Express HTTP adapter |
| `@nestjs/swagger` | 11.4.8 | Runtime Swagger/OpenAPI documentation |
| `@nestjs/config` | 4.0.4 | Environment validation/loading |
| `@aws-sdk/client-s3` | 3.1189.0 | Private MinIO/S3-compatible media storage |
| `sharp` | 0.35.6 | Image decode, metadata stripping and WebP transcode |
| `@node-rs/argon2` | 2.2.2 | Argon2id password hashing |
| `class-transformer` | 0.5.1 | Swagger peer/DTO transformation support |
| `class-validator` | 0.15.1 | Swagger peer/DTO validation support |
| `@prisma/client` | 6.19.3 | Generated database client |
| `prisma` | 6.19.3 | Schema, migrations and client generation |
| `zod` | 4.6.7 | Environment/content validation |
| `helmet` | 8.3.1 | HTTP security headers |
| `cookie-parser` | 1.4.7 | Session/CSRF cookie parsing |
| `nodemailer` | 7.0.13 | Verification/reset SMTP delivery |
| `reflect-metadata` | 0.2.2 | Decorator metadata runtime |
| `rxjs` | 7.8.2 | Nest observable support |
| `@nestjs/cli` | 11.0.24 | Build/dev CLI |
| `@nestjs/testing` | 11.2.12 | Integration test application factory |
| `vitest` | 3.2.7 | Unit/integration test runner |
| `supertest` | 7.3.2 | HTTP integration assertions |
| `@types/supertest` | 6.0.3 | Supertest types |
| `@types/express` | 5.0.6 | Express types |
| `@types/multer` | 2.3.0 | Multipart upload types |
| `@types/cookie-parser` | 1.4.10 | Cookie parser types |
| `@types/nodemailer` | 7.0.12 | Nodemailer types |
| `tsx` | 4.23.15 | Seed/test script execution |

### Data and infrastructure

| Component | Version / image | Role |
|---|---|---|
| PostgreSQL | `postgres:16-alpine` | Primary relational database |
| Prisma migrations | 5 applied migrations | Catalog, constraints, auth and media tables |
| MinIO | `quay.io/minio/minio:latest` (local via mirror) | Local S3-compatible private object storage |
| MinIO Client | `minio/mc:latest` | Bucket initialization |
| Mailpit | `axllent/mailpit:latest` | Local SMTP catcher, auth email and UI |
| Caddy | `caddy:2-alpine` | Same-origin reverse proxy |
| Docker Compose | 5.6.0 local | Local service orchestration |

MinIO and Mailpit use `latest` tags during M1/M2. Pin exact release tags or
digests before release.

### CI

GitHub Actions workflow: [`.github/workflows/ci.yml`](.github/workflows/ci.yml)

- `actions/checkout@v4`
- `pnpm/action-setup@v4`
- `actions/setup-node@v4` with Node 22
- PostgreSQL 16 service container
- Mailpit service container for auth integration tests
- S3Mock container for private media integration tests
- Prisma client generation, migrations and fixture seed
- Playwright Chromium on the runner

The action versions currently emit a Node.js 20 deprecation warning; this is a
tooling warning, not a project failure. Upgrade them separately.

### Planned, not installed yet

- M2: Argon2id password hashing, Nodemailer SMTP delivery, cookie parsing,
  opaque session/CSRF implementation.
- M2: admin draft/publish and media upload/transcode.
- M3: Leaflet map adapter and graceful tile fallback.
- Later: TanStack Query for private interactive queries, backup/restore scripts,
  monitoring and deployment planning.

No paid provider, map tile service, domain or cloud resource is configured.

---

## Architecture

```text
Browser
  │
  ▼
Caddy :3000  (same origin)
  ├── /api/v1/* ───────────────► NestJS API :3001
  └── everything else ─────────► Next.js web :3002
                                      │
                                      └── server-side fetch ──► NestJS API

NestJS API ──► PostgreSQL 16
           ──► MinIO (private media; M2)
           ──► Mailpit / SMTP (auth mail; M2)
```

- Browser sees one origin; cookies and future CSRF stay same-origin.
- Next.js never accesses PostgreSQL directly.
- API is the sole write authority.
- Public catalog reads only published versions; draft-only records are excluded.
- Mutable public data is fetched dynamically (`no-store`); caching will be
  measured before it is introduced.
- The public shell is server-rendered; interactive auth/admin UI will be client
  components using same-origin API calls.

The full design is in
[docs/06-architecture/system-architecture.md](docs/06-architecture/system-architecture.md).

---

## Data model (M1 slice)

Implemented tables:

- `catalog` — typed identity (`destination`, `category`, `place`), stable slug,
  parent/category references, draft and published version pointers, revision.
- `catalog_versions` — immutable JSONB content versions.

SQL constraints include:

- kind-specific destination/category requirements for places,
- ASCII kebab-case slug format,
- positive revision,
- JSON object content.

Seed data:

- 1 destination: Isfahan,
- 1 category: History & Culture,
- 5 published places: Naqsh-e Jahan, Ali Qapu, Chehel Sotoun, Si-o-se-pol,
  Vank Cathedral,
- 1 draft-only place that must never appear publicly.

All records are labeled fixture/demo data. They are not reviewed production
content. The full intended schema (users, sessions, trips, favorites, media,
rate limits) is in [docs/06-architecture/data-model.md](docs/06-architecture/data-model.md).

---

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Run API and web dev servers in parallel |
| `pnpm build` | Build API and web |
| `pnpm lint` | ESLint across the repo |
| `pnpm typecheck` | TypeScript checks; web runs `next typegen` first |
| `pnpm test:unit` | API unit tests |
| `pnpm test:integration` | Real PostgreSQL integration tests |
| `pnpm test:e2e` | Playwright browser tests |
| `pnpm db:generate` | Generate Prisma Client from the schema |
| `pnpm db:migrate` | Apply existing Prisma migrations |
| `pnpm db:migrate:dev` | Create/apply a development migration |
| `pnpm db:seed:demo` | Reset and seed demo fixture catalog data |
| `pnpm admin:bootstrap` | Create/update an admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD` and revoke sessions |
| `pnpm content:status` | Show draft, publication, media and source readiness |
| `pnpm content:import` | Create/refresh M2 drafts from `content/m2/catalog.json`; never touches published versions |
| `pnpm content:approve -- --reviewer "Name"` | Record human review and set source checked dates |
| `pnpm content:publish` | Publish approved, media-complete records in dependency order |
| `pnpm --filter @diyarpooy/api run db:generate` | CI-friendly Prisma generation |

`pnpm smoke` is reserved for a future smoke script; it is not yet implemented.

---

## Testing and evidence

Local commands that passed:

```text
pnpm typecheck          PASS
pnpm lint               PASS
pnpm test:unit          PASS - 10 tests
pnpm test:integration   PASS - 20 tests against PostgreSQL (10 catalog + 6 auth + 4 admin)
pnpm build              PASS — Nest build + Next production build
pnpm test:e2e           PASS - 5 E2E tests (1 admin + 1 auth + 3 public)
```

GitHub Actions:

```text
Merged PRs #1-#8  CI checks PASS
main-protection      Active; PR + required checks
admin UI branch    CI pending
```

Implemented coverage is limited to the M1 catalog slice and M2 auth/admin/content tooling. These are not full
release acceptance results:

- **NOT RUN**: source verification, translation review, media rights, publication
  of the content pack, trips, favorites, account deletion, backup/restore,
  accessibility audit, performance/load, security review, real map connectivity,
  user research and legal/privacy review.
- RTM and validation register statuses remain planned/not run until evidence is
  recorded.

The E2E suite runs against local Chrome on this Windows machine because the
Playwright Chromium download from Google storage was blocked by the network.
CI installs and uses Playwright Chromium normally.

---

## Environment variables

Copy `.env.example` to `.env`; `.env` is ignored and must never be committed.
The important groups are:

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Runtime mode |
| `WEB_PORT` / `WEB_DEV_PORT` / `API_PORT` | Caddy, Next.js and API ports |
| `PUBLIC_ORIGIN` | Trusted browser origin for URLs and CSRF |
| `TRUSTED_ORIGINS` | Comma-separated local trusted origins |
| `API_INTERNAL_URL` | Server-side Next.js → API origin |
| `DATABASE_URL` | PostgreSQL connection string |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | Local PostgreSQL container |
| `SESSION_HMAC_SECRET` / `CSRF_SECRET` / `RATE_LIMIT_SECRET` | Independent secrets; required |
| `SESSION_COOKIE_NAME` / `CSRF_COOKIE_NAME` | Cookie names |
| `SESSION_IDLE_HOURS` / `SESSION_ABSOLUTE_DAYS` | User session lifetimes |
| `ADMIN_SESSION_IDLE_MINUTES` / `ADMIN_SESSION_ABSOLUTE_HOURS` | Admin session lifetimes |
| `VERIFICATION_TTL_HOURS` / `RESET_TTL_MINUTES` / `CSRF_TTL_MINUTES` | Token lifetimes |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` / `SMTP_USER` / `SMTP_PASSWORD` / `MAIL_FROM` | Local Mailpit / future SMTP |
| `MAILPIT_UI_PORT` / `MAILPIT_URL` | Mailpit web UI and local test API |
| `S3_ENDPOINT` / `S3_REGION` / `S3_BUCKET` / `S3_ACCESS_KEY` / `S3_SECRET_KEY` / `S3_FORCE_PATH_STYLE` | Private media storage |
| `DELETION_LEDGER_*` | Separate deletion-ledger store (future) |
| `NEXT_PUBLIC_TILE_MODE` / `NEXT_PUBLIC_TILE_URL` / `NEXT_PUBLIC_TILE_ATTRIBUTION` | Browser-safe map config |
| `DOCKER_REGISTRY` / `MINIO_REGISTRY` | Local Docker image registry mirrors |
| `LOG_LEVEL` / `LOG_RETENTION_DAYS` | Logging policy |
| `BACKUP_TARGET` / `BACKUP_ENCRYPTION_KEY` | Future backup job |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_DISPLAY_NAME` / `ADMIN_LOCALE` | One-time admin bootstrap only |

Local defaults contain development-only credentials. No production secrets are
in the repository. Production configuration must fail closed on missing
mandatory secrets or unsafe cookie/origin settings.

### Docker registry mirror note

Docker Hub is blocked on the current local network. `.env` selects:

```ini
DOCKER_REGISTRY=docker.arvancloud.ir
MINIO_REGISTRY=docker.iranserver.com
```

Use `docker.io` in CI or on unrestricted networks. The mirror choices are local
environment configuration, not application architecture.

---

## Security and privacy baseline

- No secrets, tokens or private trip content in git.
- Helmet security headers on the API.
- Parameterized Prisma queries; no raw SQL in application code.
- Request IDs and a non-leaking error envelope.
- Public queries are published-only; draft-only records are excluded.
- No analytics tracker in MVP.
- Future auth will use Argon2id, opaque DB-backed sessions, rotation/revocation,
  CSRF synchronizer tokens, strict Origin checks and rate limits.
- Future account deletion will use an independent deletion ledger and restore
  suppression.
- Privacy notice, legal review, retention approval and real provider checks are
  still pending.

See [docs/06-architecture/security-privacy.md](docs/06-architecture/security-privacy.md).

---

## Branch and release workflow

`main` is protected by the `main-protection` ruleset:

- pull request required before merge,
- required checks: `Lint, typecheck, test and build` and `Playwright fixture E2E`,
- branch must be up to date,
- force pushes blocked,
- branch deletion restricted.

Recommended flow:

```powershell
git switch main
git pull
git switch -c feat/m2-auth

# implement and test
git add .
git commit -m "feat(api): add auth foundation"
git push -u origin feat/m2-auth
```

Open a pull request, wait for both checks, then merge. Use conventional commit
prefixes (`feat:`, `fix:`, `docs:`, `chore:`, `test:`).

### Versioning

The app uses Semantic Versioning in the root `package.json`. Keep these three
versions separate:

| Axis | Current value |
|---|---|
| Application version | `0.2.0` - M1 + M2 complete; not a public release |
| Documentation handoff | `1.0` |
| Requirements revision | `0.3` |

The application version is tracked manually in the root `package.json` and in
this README. Update it at milestone/release boundaries, not on every commit or
PR. Add user-visible changes to `CHANGELOG.md` under `## [Unreleased]`.

There is **no automated release workflow**. Tags are optional milestone
markers; the current baseline tag is `v0.1.0`. The `v0.2.0` version is prepared
in this branch and should be tagged only after the release PR merges. See
[docs/09-delivery/versioning-policy.md](docs/09-delivery/versioning-policy.md).

---

## Documentation map

### Authoritative for implementation

| Document | Purpose |
|---|---|
| [AGENTS.md](AGENTS.md) | Scope, authority, workflow and stop conditions |
| [Implementation baseline](docs/06-architecture/implementation-baseline.md) | Working defaults and conflict precedence |
| [System architecture](docs/06-architecture/system-architecture.md) | Boundaries, flows and ADRs |
| [Data model](docs/06-architecture/data-model.md) | Entities, constraints and transactions |
| [API contract](docs/06-architecture/api-contract.md) | Endpoint and behavior conventions |
| [OpenAPI JSON](docs/06-architecture/openapi.json) | Machine-readable routes and shapes |
| [Security and privacy](docs/06-architecture/security-privacy.md) | Threat model, session and deletion rules |
| [UI/UX specification](docs/07-ux/ui-ux-specification.md) | Sitemap and screen behavior |
| [Design system](docs/07-ux/design-system.md) | Tokens and component inventory |
| [Execution guide](docs/08-delivery/execution-guide.md) | Repo structure, milestones, CI |
| [Quality and release](docs/08-delivery/quality-release.md) | Test strategy and release gates |
| [Deployment runbook](docs/08-delivery/deployment-runbook.md) | Infrastructure, environment and recovery |
| [Local admin runbook](docs/08-delivery/local-admin-access.md) | Admin bootstrap, password changes and sessions |
| [Content seeding](docs/08-delivery/content-seeding.md) | Sourcing, translation and publication |
| [Project status](docs/00-project-status.md) | Current repository state |
| [M1 report](docs/09-delivery/m1-report.md) | M1 evidence and limitations |
| [M2 auth report](docs/09-delivery/m2-auth-report.md) | Auth API evidence and limitations |
| [M2 auth web report](docs/09-delivery/m2-auth-web-report.md) | Auth UI evidence and limitations |
| [M2 admin API report](docs/09-delivery/m2-admin-api-report.md) | Admin catalog/media API evidence and limitations |
| [M2 admin web report](docs/09-delivery/m2-admin-web-report.md) | Admin UI evidence and limitations |
| [M2 content report](docs/09-delivery/m2-content-report.md) | Content pack, review workflow and publication gates |
| [M2 source review](docs/09-delivery/m2-source-review.md) | Source/coordinate review findings and fixes |
| [M2 completion report](docs/09-delivery/m2-completion-report.md) | M2 exit evidence and remaining release steps |
| [Backlog](docs/09-delivery/backlog.md) | Dependency-ordered issues |
| [Versioning policy](docs/09-delivery/versioning-policy.md) | App semver, docs version, tags and releases |
| [ADR-000](docs/06-architecture/adr/ADR-000-working-baseline.md) | Working-baseline decision |
| [POC-01 reference](reference/README.md) | Disposable localization/map spike |

### Historical requirements and analysis

| Document | Status |
|---|---|
| [Product definition](docs/01-discovery/product-definition.md) | Direction confirmed; baseline proposed |
| [Discovery and feasibility](docs/01-discovery/discovery-feasibility.md) | Draft; validation pending |
| [Project charter](docs/02-product/project-charter.md) | Draft for review |
| [Product identity](docs/02-product/product-identity.md) | Name confirmed; design/clearance pending |
| [Brand guidelines](docs/02-product/brand-guidelines.md) | Proposed visual/verbal identity |
| [PRD](docs/03-requirements/prd.md) | Draft |
| [SRS](docs/03-requirements/srs.md) | Draft |
| [Functional requirements](docs/03-requirements/functional-requirements.md) | Draft for review |
| [Non-functional requirements](docs/03-requirements/non-functional-requirements.md) | Draft for review |
| [Business rules](docs/03-requirements/business-rules.md) | Draft for review |
| [User stories and acceptance](docs/03-requirements/user-stories-acceptance.md) | Draft for review |
| [Requirements traceability](docs/03-requirements/requirements-traceability-matrix.md) | Draft for review |
| [Use cases](docs/03-requirements/use-case-specifications.md) | Draft for review |
| [Validation plan](docs/05-validation/validation-plan.md) | Planned; no results |
| [Decision review](docs/05-validation/decision-review.md) | Q-01–10 open |
| [Changelog](CHANGELOG.md) | Application changelog and documentation handoff history |

Where older documents conflict with the implementation baseline, the baseline
is the local implementation source of truth. Confirmed product scope still wins.
Material changes require an ADR and owner review.

---

## Known limitations

- Five reviewed records are published locally; the full catalog target (TDP-160)
  and public image rendering (M3) remain.
- Admin browser coverage for media, publish/unpublish and stale revisions is not implemented yet.
- Media has one WebP derivative per upload; no responsive variants, delete or
  cleanup job yet.
- No map; detail pages show coordinates and text fallback only.
- M1 demo fixtures remain in the local catalog alongside the five reviewed
  records; they must stay out of production seed.
- No accessibility audit, performance measurement, load test, backup/restore
  rehearsal or security audit.
- No domain, provider, email, map or cloud account selected.
- No public deployment.
- Docker image tags for MinIO/Mailpit are not pinned yet.
- GitHub Actions actions emit a Node.js 20 deprecation warning; upgrade later.

---

## Troubleshooting

### `node -v` shows 25.x but the project needs 22

That is expected. Run project commands through pnpm:

```powershell
pnpm exec node -v
# v22.24.0
```

`use-node-version=22.24.0` in `.npmrc` scopes Node 22 to this project.

### Docker pull fails with 403 / connection reset

Docker Hub is blocked on the current network. Keep the mirror values in `.env`,
or switch to `docker.io` on an unrestricted network.

### Mailpit port 1025 is already in use

ASUS software on this machine listens on 1025/1026. Mailpit host SMTP is mapped
to `3525`; the container still listens on 1025.

### Caddy returns 502

Make sure `pnpm dev` is running (Next on 3002, API on 3001) and Caddy is up:

```powershell
docker compose ps
pnpm dev
```

### Playwright cannot download Chromium

Local E2E uses installed Google Chrome when `CI` is not set. CI installs
Chromium with `playwright install --with-deps chromium`.

### `pnpm db:migrate` says `.env` is missing

Copy the environment contract first:

```powershell
Copy-Item .env.example .env
```

---

## License

A project code license has not been selected yet. Do not assume reuse rights.
Content, media and source licensing require separate review before publication.
