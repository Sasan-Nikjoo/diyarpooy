# Changelog

All notable changes to the Diyarpooy application are recorded here.

The application version follows [Semantic Versioning](https://semver.org/).
The documentation handoff version and requirements revisions are tracked
separately and are not application releases. See
[docs/09-delivery/versioning-policy.md](docs/09-delivery/versioning-policy.md).

## [0.2.0] — 2026-12-12

### Added

- M2 auth API foundation: Argon2id passwords, email verification, login/logout,
  password recovery, opaque DB sessions, CSRF/Origin checks and rate limits.
- Admin bootstrap CLI and admin role guard.
- Nodemailer delivery through local Mailpit and auth integration tests.
- Runtime Swagger UI/JSON for implemented catalog and auth routes.
- fa/en auth pages: login, register, email verification, password recovery,
  auth-aware header and draft privacy notice.
- Playwright auth E2E through Mailpit.
- Admin catalog/media API foundation: draft/publish/unpublish, private MinIO
  storage, sharp WebP transcoding, media gating and If-Match revision checks.
- Admin/media Swagger tags and integration tests.
- M2 admin UI: bilingual catalog lists, draft creation, shared fa/en editor with
  sources and coordinates, media library/upload/picker, publish/unpublish with
  revision and publication-error feedback, and admin E2E.
- M2 content pack: five sourced bilingual places, two destinations and one
  category with licensed media, review checklist and gated
  import/approve/publish commands; all eight records published locally.
- Ravagh Pro variable typeface, self-hosted from an owner-licensed WOFF2 that is
  excluded from the public repository; fallback stack retained.

### Changed

- Application versioning stays manual in the README and `package.json`; no
  automated release workflow is configured.

### Fixed

- M2 source review corrected Shiraz and Vakil Bazaar coordinates, Persepolis
  wording/coordinates, Golestan wording/coordinates and Tehran's population
  wording.

## [0.1.0] — 2026-12-11

### Added

- pnpm monorepo with NestJS API and Next.js App Router web application.
- Persian/English public catalog slice with home, destinations, explore/search
  and place detail pages.
- PostgreSQL 16 + Prisma catalog schema, two reviewed migrations and SQL
  constraints.
- Demo fixture seed: 1 destination, 1 category, 5 published places and 1
  draft-only record.
- Public catalog API with published-only queries, pagination, search,
  destination/category filters and health endpoints.
- Local Docker Compose stack: PostgreSQL, MinIO, Mailpit and Caddy.
- Vitest unit tests, real-PostgreSQL integration tests and Playwright E2E tests.
- GitHub Actions quality and E2E workflows.
- README technology/package inventory and local setup guide.
- `main` ruleset requiring pull requests and both CI status checks.

### Changed

- Project-local Node 22.24.0 via pnpm `use-node-version`; system Node remains
  untouched.
- Next type generation runs before web typecheck.
- Prisma client generation runs in CI before typecheck and seeding.

### Documentation

- Preserved the full handoff v1.0 documentation set and M1 evidence report.
- Added ADR-000 working-baseline decision, project status and dependency-ordered
  backlog.

## Documentation handoff history

### Handoff v1.0 — 2026-12-08

- Added AGENTS.md, implementation defaults, architecture/ADRs, ERD/SQL, REST/OpenAPI, security, UI/UX and design system, delivery/test/deployment/content guides.
- Bundled existing POC-01 source unchanged.
- Preserved prior requirements and 44-row RTM; FR-15 optional and deferred by working baseline.
- No owner approval, implementation, dependency resolution, actual validation or public deployment claimed.

### v0.5 — 2026-12-08

- Added POC-01 execution record and linked standalone source artifact (`diyarpooy-poc-01.zip`).
- Prepared localized Next.js/Leaflet fixture prototype and 10 Playwright test instances; syntax-only check passed (11 TypeScript files). Registry DNS unavailable; dependencies, lockfile, build, browser tests and provider checks not run.
- Updated VAL-03 register status to source prepared / not run; Q-03/Q-05 open. Canonical PRD/SRS and 44 RTM entries unchanged.

### v0.4 — 2026-12-08

- Added seven validation workbench files: Q-01–10 decision review, VAL-01–08 plan/register, five technical PoC plans, provider/cost worksheet and evidence templates.
- Updated README, feasibility, validation gate, roadmap and risk register. Canonical PRD/SRS/FR/NFR/BR and 44 RTM entries retained at their existing revision; proposals not silently adopted.
- Re-estimated validation effort to 20–28h before owner review. No experiment executed, no purchase, no baseline approved.

### v0.3 — 2026-12-08

- Added stakeholder analysis, 4 hypothetical personas, 3 journeys, 15 use cases with SVG/DOT diagram, 15 FR (14 Must, 1 optional), 10 NFR, 15 business rules, 15 stories, acceptance scenarios and CSV/Markdown RTM.
- Retained TDP-001, PR-01–12, FR-01–12 and NFR-01–09. FR-13–15 and NFR-10 elaborate existing scope; optional features remain optional.
- Linked PRD/SRS, content policy, roadmap and decision register to detailed requirements; added D-013 and validation Q-01–10.
- Updated documentation revision; retained previous archive. All proposed limits, provider selection and owner approval remain open. No user research, PoC, executable test, deployment or domain purchase performed.

### v0.2 — 2026-12-08

#### Confirmed

- Owner selected Diyarpooy (دیارپوی) as the project brand. Retained TDP-001 and all existing requirement IDs.

#### Added

- Detailed product identity, proposed tagline and technical naming conventions.
- Brand guidelines for verbal identity, logo direction, colors, typography, imagery and bilingual implementation.
- D-011 (confirmed name) and D-012 (proposed creative direction); domain and clearance status.

#### Updated

- README, discovery, charter, PRD, SRS, localization policy, roadmap and decision/risk register to use the new name.
- DISC-02 now focuses on clearance rather than name selection.

#### Unchanged / pending

- Iran, bilingual, hybrid discovery/planning, curated content, no monetization, solo 5–10h/week; original MVP and 240–260h planning estimate unchanged.
- Domain and trademark checks, visual approval, user research, technical spikes, provider selection, PRD/SRS approval and implementation remain pending.
- No repository, application code, logo assets, cloud resources or domain registrations created. The v0.1 archive remains unchanged.

### v0.1 — 2026-12-08

- Initial 10-document draft for TDP-001, with temporary product name and proposed requirements, roadmap and feasibility work.
