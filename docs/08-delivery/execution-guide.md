# Agent execution guide / repository and delivery plan
Agent owns task decomposition, implementation and test execution; do not treat this as an issue tracker or completed sprint plan. Initial effort estimate 258–266h was solo planning only; agent re-estimates by milestone, separates content/validation from coding.

## Target repository
```text
diyarpooy/
  AGENTS.md README.md CHANGELOG.md
  docs/ (this handoff, decisions and evidence)
  apps/web/ (Next App Router, src/app/[locale], components, features, i18n, messages)
  apps/api/ (Nest modules, prisma/schema.prisma, migrations, tests)
  packages/contracts/ (OpenAPI-generated types + shared locale/error constants)
  packages/config/ (shared TS/ESLint configuration as needed)
  infra/compose/ (local and production manifests)
  infra/proxy/ (reverse proxy configuration)
  scripts/ (seed, content import, admin bootstrap, backup/restore, smoke)
  tests/e2e/ (Playwright, fixtures)
  .github/workflows/ (CI, release; deploy gated)
  pnpm-workspace.yaml package.json pnpm-lock.yaml .env.example
```
No app files in this handoff except separate POC reference. Initialize actual project with supported pinned packages and commit lockfile. Root scripts `dev`, `lint`, `typecheck`, `test:unit`, `test:integration`, `test:e2e`, `build`, `db:migrate`, `db:seed:demo` and `smoke`; document exact commands and workspace filters. Docker Compose dev provides PostgreSQL, private S3-compatible local storage, Mailpit, reverse proxy, web/API as appropriate. Next uses web/API ports internally; browser sees one origin; local localhost:3000 via proxy. No production secrets in .env.example.

## Milestones / dependency order (agent creates detailed issues)
| Milestone | Outcome | Trace / exit |
|---|---|---|
| M0 | Review working baseline, run POC-01 and targeted date/auth/cloud/content spikes; track blocked external checks | VAL-01–08, preserve NOT RUN; local blockers resolved or documented |
| M1 | Monorepo, DB migration, health, proxy, locale shell, CI | FR-04,NFR-08; vertical slice fixture data + test |
| M2 | Content model, admin bootstrap/auth, media and draft publish; 5 reviewed records | FR-05/10/11, BR-01/02/09; no private content leaks |
| M3 | Public pages/search/map, localized SEO, content curation | FR-01–04, NFR-07/10; guest paths in both locales |
| M4 | User accounts, favorites, settings, verified deletion | FR-05/06/12/14; privacy/ownership tests |
| M5 | Trip engine + planner and safe date changes | FR-07/08/09/13; concurrency and calendar tests |
| M6 | Quality hardening, full catalog, end-to-end flows and recovery | FR-01–14, NFR-01–10, all required acceptance/test IDs |
| M7 | Staging/prod release only if owner authorizes and gates pass | deployment, rollback, restore, monitoring evidence |

Agent may implement auth foundation before admin as dependency; no artificial sequential blocking on provider selection or interviews. Optional FR-15 remains deferred. Issue template: title, goal, linked FR/BR/NFR/AC/TC, dependency, scope/non-scope, implementation checklist, acceptance tests, estimate, evidence, status. WIP 1. Branch `feat/<issue>-<short-name>` etc.; conventional commits, pull request with test evidence, reviewer approval if available; do not bypass protections or fabricate reviews. GitHub resources only with permission.

## CI and release gate
PR checks: frozen lockfile install, lint (separate from Next build), typecheck, unit, DB integration (fresh migration on test Postgres), API contract diff, Playwright fixture tests, build web/API, dependency + secret scan. Test only local/owned endpoints. Release image immutable SHA, build once in CI, staging pull, migration with backup, health/readiness and smoke, release approval before production. No direct main deployment without gates. Keep docs version distinct from application semver. Migration changes expand/contract; rollback app only when schema compatible, otherwise forward fix/isolated restore approved. No destructive migration without backup and owner approval.
