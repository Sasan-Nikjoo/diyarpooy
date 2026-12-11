# Diyarpooy — repository status

Status date: 2026-12-11 | Project: TDP-001 | Target: v1.0 MVP
Owner: project owner | Repository: local Git repository with `origin` configured; no deployment

## Current state

- Handoff v1.0 documentation was moved from `diyarpooy-agent-handoff-v1.0/` to the repository root.
- The repository is a pnpm monorepo with M1 catalog, complete local M2 auth flow, an M2 admin catalog/media API and admin UI, plus an M2 content pack imported as drafts: NestJS APIs, Swagger, private MinIO media, Prisma migrations, Mailpit email, PostgreSQL integration tests and Playwright E2E.
- Application version is `0.1.0`; documentation handoff is `1.0`; requirements revision is `0.3`. Versioning is manual; see [versioning-policy.md](09-delivery/versioning-policy.md).
- Local gates pass: lint, typecheck, 10 unit tests, 20 PostgreSQL integration tests, production builds and 5 E2E tests. The admin UI exists and eight M2 content drafts are imported; publication, reviewed content, trips, favorites and deletion are not complete yet.
- GitHub Actions passed on the merged PRs; the `main-protection` ruleset requires a pull request and CI checks before merge.
- No deployment, paid resource, domain purchase or public release has been performed.
- Validation register and RTM statuses remain NOT RUN / PLANNED; evidence is recorded in [m1-report.md](09-delivery/m1-report.md), [m2-auth-report.md](09-delivery/m2-auth-report.md), [m2-auth-web-report.md](09-delivery/m2-auth-web-report.md), [m2-admin-api-report.md](09-delivery/m2-admin-api-report.md), [m2-admin-web-report.md](09-delivery/m2-admin-web-report.md) and [m2-content-report.md](09-delivery/m2-content-report.md).

## Authority when documents differ

1. Confirmed owner decisions and confirmed product scope.
2. `docs/06-architecture/implementation-baseline.md` for local-development defaults.
3. `docs/08-delivery/execution-guide.md` for repository structure, milestones and delivery workflow.
4. `docs/06-architecture/` and `docs/07-ux/` implementation specifications.
5. Older v0.3–v0.5 drafts for history, IDs and acceptance criteria.

The working-baseline decision is recorded in
[ADR-000](06-architecture/adr/ADR-000-working-baseline.md).

## Monorepo layout

```text
diyarpooy/
  AGENTS.md README.md CHANGELOG.md HANDOFF-VERIFICATION.md
  docs/
  reference/
  apps/
    web/                 # Next.js App Router public fa/en slice
    api/                 # NestJS modular monolith and Prisma catalog slice
  packages/
    contracts/           # shared locale/catalog types and constants
    config/              # shared TypeScript configuration
  infra/
    compose/             # local Compose stack
    proxy/               # Caddy same-origin proxy
  scripts/               # seed/import/bootstrap/backup/smoke (planned)
  tests/e2e/             # Playwright fixtures and tests
  .github/workflows/     # CI workflow; remote execution pending
  package.json pnpm-workspace.yaml .env.example
```

## Environment baseline

- Required Node major: 22 LTS (`.nvmrc`).
- Required pnpm major: 10 (`packageManager`: pnpm 10.34.9).
- `.npmrc` sets `use-node-version=22.24.0`, so pnpm downloads and uses Node 22.24.0 **for this project only**. Project scripts and `pnpm exec` run under Node 22; the system-wide `node` command remains untouched.
- Docker Compose provides PostgreSQL 16, private S3-compatible storage, Mailpit and the reverse proxy for local development.
- Local infrastructure is running: PostgreSQL 16, MinIO, Mailpit and Caddy. Docker Hub is blocked on the current network, so `.env` uses `docker.arvancloud.ir` and `docker.iranserver.com` mirrors; use `docker.io` in CI or on unrestricted networks. CI uses the public `adobe/s3mock` container as its S3-compatible service.
- Current machine: system Node 25.9 (not used by project commands), pnpm 10.34.9, Docker 29.8.2 and Compose 5.6.0. The Docker daemon has been started and verified.

## Open decisions and gates

- Q-01–10 remain owner decisions; local defaults are implemented only as working defaults.
- VAL-01–08 are not run.
- POC-01 source exists but its runtime, browser and provider checks are not run.
- Content rights, translation review, domain/trademark clearance, provider selection, privacy/legal review and public release remain owner-gated.

## Next actions

1. Review the [M2 source review](09-delivery/m2-source-review.md), open the English Wikipedia/Britannica links that were not directly reachable, and record named approval.
2. Run `pnpm content:approve -- --reviewer "<name>"` and `pnpm content:publish`; verify both locales and public media.
3. Add browser coverage for media upload, publish/unpublish and stale revisions.
4. Run accessibility and responsive checks, complete M2 evidence and then manually bump the app version to 0.2.0.
5. Keep `docs/05-validation/validation-register.csv` at NOT RUN until evidence exists and keep fixture content out of production seed.

## Reporting rule

At each milestone, report changed files, requirement IDs, commands actually run,
test evidence, failures, open risks and next tasks. Never mark a test PASS without
an executed command and recorded evidence.
