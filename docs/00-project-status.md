# Diyarpooy — repository status

Status date: 2026-12-12 | Project: TDP-001 | Target: v1.0 MVP
Owner: project owner | Repository: local Git repository with `origin` configured; no deployment

## Current state

- Handoff v1.0 documentation was moved from `diyarpooy-agent-handoff-v1.0/` to the repository root.
- The repository is a pnpm monorepo with M1 catalog and a locally complete M2: auth, admin catalog/media, bilingual publication flow and eight reviewed/published content records with licensed media.
- Application version is `0.2.0`; documentation handoff is `1.0`; requirements revision is `0.3`. Versioning is manual; see [versioning-policy.md](09-delivery/versioning-policy.md).
- Local gates pass: lint, typecheck, 10 unit tests, 20 PostgreSQL integration tests, production builds and 5 E2E tests. Five places, two destinations and one category are published; trips, favorites and deletion are not implemented yet.
- GitHub Actions passed on the merged PRs; the `main-protection` ruleset requires a pull request and CI checks before merge.
- No deployment, paid resource, domain purchase or public release has been performed.
- Validation register and RTM statuses remain NOT RUN / PLANNED; evidence is recorded in [m1-report.md](09-delivery/m1-report.md), [m2-auth-report.md](09-delivery/m2-auth-report.md), [m2-auth-web-report.md](09-delivery/m2-auth-web-report.md), [m2-admin-api-report.md](09-delivery/m2-admin-api-report.md), [m2-admin-web-report.md](09-delivery/m2-admin-web-report.md), [m2-content-report.md](09-delivery/m2-content-report.md), [m2-source-review.md](09-delivery/m2-source-review.md) and [m2-completion-report.md](09-delivery/m2-completion-report.md).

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

1. Merge the M2 release PR after CI passes; then create the manual `v0.2.0` tag.
2. Start M3 public discovery (TDP-130–134), including public media rendering, search and SEO.
3. Add browser coverage for media upload, publish/unpublish and stale revisions.
4. Plan the reviewed catalog target (TDP-160) and keep fixtures out of production seed.
5. Keep `docs/05-validation/validation-register.csv` at NOT RUN until evidence exists.

## Reporting rule

At each milestone, report changed files, requirement IDs, commands actually run,
test evidence, failures, open risks and next tasks. Never mark a test PASS without
an executed command and recorded evidence.
