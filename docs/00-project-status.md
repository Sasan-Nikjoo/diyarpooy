# Diyarpooy — repository status

Status date: 2026-12-10 | Project: TDP-001 | Target: v1.0 MVP
Owner: project owner | Repository: local Git repository, no remote configured

## Current state

- Handoff v1.0 documentation was moved from `diyarpooy-agent-handoff-v1.0/` to the repository root.
- The repository is initialized as a pnpm monorepo. No application code, dependency lockfile, database migration or deployment exists yet.
- No test has been executed. All validation and RTM test statuses remain NOT RUN / PLANNED.
- No paid resource, domain, account, remote repository, push or public deployment has been created.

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
    web/                 # Next.js App Router (planned)
    api/                 # NestJS modular monolith (planned)
  packages/
    contracts/           # OpenAPI-generated types and shared constants (planned)
    config/              # shared TypeScript/ESLint configuration (planned)
  infra/
    compose/             # local and production Compose manifests (planned)
    proxy/               # reverse proxy configuration (planned)
  scripts/               # seed, import, bootstrap, backup/restore, smoke (planned)
  tests/e2e/             # Playwright fixtures and tests (planned)
  .github/workflows/     # CI and gated release workflows (planned)
  package.json pnpm-workspace.yaml .env.example
```

## Environment baseline

- Required Node major: 22 LTS (`.nvmrc`).
- Required pnpm major: 10 (`packageManager`: pnpm 10.34.9).
- `.npmrc` sets `use-node-version=22.24.0`, so pnpm downloads and uses Node 22.24.0 **for this project only**. Project scripts and `pnpm exec` run under Node 22; the system-wide `node` command remains untouched.
- Docker Compose will provide PostgreSQL, private S3-compatible storage, Mailpit and the reverse proxy.
- Local infrastructure is running: PostgreSQL 16, MinIO, Mailpit and Caddy. Docker Hub is blocked on the current network, so `.env` uses `docker.arvancloud.ir` and `docker.iranserver.com` mirrors; use `docker.io` in CI or on unrestricted networks.
- Current machine: system Node 25.9 (not used by project commands), pnpm 10.34.9, Docker 29.8.2 and Compose 5.6.0. The Docker daemon has been started and verified.

## Open decisions and gates

- Q-01–10 remain owner decisions; local defaults are implemented only as working defaults.
- VAL-01–08 are not run.
- POC-01 source exists but its runtime, browser and provider checks are not run.
- Content rights, translation review, domain/trademark clearance, provider selection, privacy/legal review and public release remain owner-gated.

## Next actions

1. Review `docs/09-delivery/backlog.md` and confirm milestone order.
2. Execute M0 spikes and start the M1 thin vertical slice.
3. Keep `docs/05-validation/validation-register.csv` at NOT RUN until evidence exists.

## Reporting rule

At each milestone, report changed files, requirement IDs, commands actually run,
test evidence, failures, open risks and next tasks. Never mark a test PASS without
an executed command and recorded evidence.
