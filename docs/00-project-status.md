# Diyarpooy — repository status

Status date: 2026-12-10 | Project: TDP-001 | Target: v1.0 MVP
Owner: project owner | Repository: local Git repository with `origin` configured; no deployment

## Current state

- Handoff v1.0 documentation was moved from `diyarpooy-agent-handoff-v1.0/` to the repository root.
- The repository is a pnpm monorepo with a working M1 catalog vertical slice: NestJS API, Next.js fa/en pages, Prisma schema/migrations, fixture seed, PostgreSQL integration tests and Playwright E2E tests.
- Application version is `0.1.0`; documentation handoff is `1.0`; requirements revision is `0.3`. Versioning rules are in [versioning-policy.md](09-delivery/versioning-policy.md).
- Local gates pass: lint, typecheck, 2 unit tests, 9 PostgreSQL integration tests, production builds and 3 E2E tests.
- GitHub Actions passed on PR #1 and on `main` (run #4, commit `3c1d211`, 2m 50s). The `main-protection` ruleset requires a pull request and both CI checks before merge.
- The remote CI workflow is active. No deployment, paid resource, domain purchase or public release has been performed.
- Validation register and RTM statuses remain NOT RUN / PLANNED; M1 evidence is recorded in [m1-report.md](09-delivery/m1-report.md).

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
- Local infrastructure is running: PostgreSQL 16, MinIO, Mailpit and Caddy. Docker Hub is blocked on the current network, so `.env` uses `docker.arvancloud.ir` and `docker.iranserver.com` mirrors; use `docker.io` in CI or on unrestricted networks.
- Current machine: system Node 25.9 (not used by project commands), pnpm 10.34.9, Docker 29.8.2 and Compose 5.6.0. The Docker daemon has been started and verified.

## Open decisions and gates

- Q-01–10 remain owner decisions; local defaults are implemented only as working defaults.
- VAL-01–08 are not run.
- POC-01 source exists but its runtime, browser and provider checks are not run.
- Content rights, translation review, domain/trademark clearance, provider selection, privacy/legal review and public release remain owner-gated.

## Next actions

1. Review the [M1 report](09-delivery/m1-report.md) and backlog status.
2. Start M2 auth/admin work on a feature branch.
3. Keep `docs/05-validation/validation-register.csv` at NOT RUN until evidence exists and keep fixture content out of production seed.

## Reporting rule

At each milestone, report changed files, requirement IDs, commands actually run,
test evidence, failures, open risks and next tasks. Never mark a test PASS without
an executed command and recorded evidence.
