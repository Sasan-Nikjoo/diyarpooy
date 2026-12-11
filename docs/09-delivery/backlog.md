# Diyarpooy ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â implementation backlog

Status: working backlog v0.1 | Date: 2026-12-10 | Project: TDP-001
Owner: project owner | WIP limit: 1 active implementation task
Scope: Must requirements only (FR-01ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ14, NFR-01ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ10); FR-15 and PR-12 deferred.

This is a repository backlog, not a tracker export. No GitHub issues, remote
repository or sprint commitment has been created. Sizes are provisional
re-estimates after M0; they are not commitments and do not replace the
validation plan.

## Dependency order

```text
M0  Baseline, environment, spikes, content sample
 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬> M1  Monorepo, database, health, locale shell, public fixture slice, CI
      ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬> M2  Auth foundation, admin, draft/publish, media
           ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬> M3  Public catalog, search, map, SEO
           ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬> M4  Favorites, profile, deletion
           ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬> M5  Trips and planner
                ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬> M6  Hardening, full content, E2E, recovery
                     ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬> M7  Staging and production release (owner-gated)
```

M3, M4 and M5 may overlap only after M2's publication contract is stable.
No optional feature may start before all M6 Must gates are passing.

## Milestones

| Milestone | Outcome | Exit evidence | Provisional size |
|---|---|---|---|
| M0 | Working baseline, environment, POC-01/POC-02, five content samples | Spike records, environment commands, content review notes | 20ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ28h |
| M1 | Thin vertical slice: monorepo, PostgreSQL, health, fa/en shell, fixture catalog | Migration, integration test, E2E smoke, CI run | 16ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ24h |
| M2 | Auth foundation, admin bootstrap, draft/publish, media, five reviewed records | Auth/ownership/publication/media tests | 24ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ32h |
| M3 | Public discovery: destinations, places, search, map, locale/SEO | TC-FR-01/02/03/04, TC-NFR-07/10 | 32ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ45h |
| M4 | Favorites, settings, verified deletion | TC-FR-06/12/14, TC-NFR-06/09 | 20ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ28h |
| M5 | Trips, day/item ordering, safe date changes, planner UI | TC-FR-07/08/09/13, concurrency tests | 30ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ38h |
| M6 | Full catalog, security/a11y/performance, recovery, full E2E | All Must RTM rows + release gates | 30ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ40h |
| M7 | Staging and production release only after owner approval | Deployment, rollback and restore evidence | Owner-gated |

Sizes exclude external waiting, content rights review and user sessions.
Re-estimate after M0; do not treat the total as approved effort.

## M0 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â Baseline and validation

| ID | Issue | Depends | Requirements | Planned tests | Size | Status |
|---|---|---|---|---|---|---|
| TDP-101 | Initialize monorepo, root docs, env contract and Git repository | ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â | NFR-08 | Repository/CI smoke | S | Done |
| TDP-102 | Record working-baseline ADR, project status and this backlog | TDP-101 | NFR-08 | Document review | S | In review |
| TDP-103 | Configure project-local Node 22 and pnpm 10; start Docker daemon | TDP-101 | NFR-08 | Version commands | S | Done |
| TDP-104 | Execute POC-01 locale/map spike and record actual evidence | TDP-103 | FR-03, FR-04, NFR-03, NFR-10 | TC-FR-03, TC-FR-04, TC-NFR-03, TC-NFR-10 | M | Open |
| TDP-105 | Execute POC-02 trip/date/order spike with real PostgreSQL | TDP-103 | FR-07, FR-08, FR-09, BR-05ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ08 | TC-FR-07, TC-FR-08, TC-FR-09 | M | Open |
| TDP-106 | Prepare five fully sourced bilingual content records | TDP-102 | BR-02, VAL-02 | Content review checklist | M | Open |
| TDP-107 | Verify local PostgreSQL, private object storage, Mailpit and proxy | TDP-103 | NFR-08 | Infrastructure smoke | S | Done |

M0 does not block reversible M1 scaffolding. External provider checks remain
BLOCKED/NOT RUN rather than being silently marked passed.

TDP-103 uses pnpm's `use-node-version=22.24.0` setting. Node 22 is downloaded
and used only for this project's pnpm commands; the system-wide `node` version
is intentionally left unchanged.

## M1 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â Thin vertical slice

| ID | Issue | Depends | Requirements | Planned tests | Size | Status |
|---|---|---|---|---|---|---|
| TDP-110 | Create pnpm workspace packages and shared TS/ESLint config | TDP-101 | NFR-08 | Install/lint/typecheck | M | Done |
| TDP-111 | Add local Docker Compose: PostgreSQL, MinIO, Mailpit, Caddy | TDP-103 | NFR-06, NFR-08 | Compose health/smoke | M | Done |
| TDP-112 | Add initial Prisma schema and reviewed SQL migration | TDP-111 | Data model, NFR-06 | Fresh migration on test DB | M | Done |
| TDP-113 | Add Nest platform module, config validation, request ID, health, errors | TDP-110, TDP-112 | NFR-01, NFR-08 | TC-NFR-01, health integration | M | Done |
| TDP-114 | Add Next locale shell with `/fa` and `/en`, RTL/LTR and messages | TDP-110 | FR-04, BR-15 | TC-FR-04 smoke | M | Done |
| TDP-115 | Add public destination/place read API over fixture data | TDP-112, TDP-113 | FR-01, BR-01 | TC-FR-01-01 | M | Done |
| TDP-116 | Add public list/detail pages over the fixture slice | TDP-114, TDP-115 | FR-01, FR-04 | TC-FR-01-02 | M | Done |
| TDP-117 | Add CI: frozen install, lint, typecheck, unit, DB integration, build | TDP-110 | NFR-08 | Pipeline exercise | M | Done |
| TDP-118 | Add Playwright fixture smoke for fa/en list/detail | TDP-116, TDP-117 | FR-01, FR-04, NFR-03 | TC-FR-01, TC-FR-04 | S | Done |

M1 exit is a demonstrable local slice, not a release. Fixtures must be clearly
labeled and excluded from production seed. The local M1 slice was completed on
2026-12-10; see [m1-report.md](m1-report.md). Remote CI execution remains pending.

Local Compose uses registry mirrors where Docker Hub is blocked
(`DOCKER_REGISTRY`, `MINIO_REGISTRY` in `.env`). Mailpit's host SMTP port is
`3525` because ports `1025`/`1026` are occupied by ASUS software on the current
machine; the container still listens on `1025`.

## M2 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â Auth, admin content and publication

| ID | Issue | Depends | Requirements | Planned tests | Size | Status |
|---|---|---|---|---|---|---|
| TDP-120 | Implement registration, verification, login, logout, recovery | TDP-113 | FR-05, BR-10 | TC-FR-05-01/02 | L | Done |
| TDP-121 | Implement opaque sessions, CSRF, origin check, rate limits | TDP-120 | NFR-01, BR-03 | TC-FR-05-03, TC-NFR-01 | L | Done |
| TDP-122 | Add admin bootstrap CLI and role guard; no default credential | TDP-120 | FR-10, BR-03 | Admin authorization tests | M | Done |
| TDP-123 | Implement catalog drafts, atomic publish/unpublish and parent rules | TDP-122 | FR-10, FR-11, BR-01/02/09 | TC-FR-10, TC-FR-11 | L | Done |
| TDP-124 | Implement private media upload, validation, transcode and public gating | TDP-113 | FR-10, NFR-01, BR-02 | Upload/media negative tests | L | Done |
| TDP-125 | Build admin content list/editor with fa/en required fields and preview | TDP-123, TDP-124 | FR-10, FR-11, NFR-02 | Admin E2E | L | Open |
| TDP-126 | Import/review five bilingual records and publish through the real flow | TDP-106, TDP-125 | BR-02, VAL-02 | Content/publication review | M | Open |

## M3 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â Public discovery

| ID | Issue | Depends | Requirements | Planned tests | Size | Status |
|---|---|---|---|---|---|---|
| TDP-130 | Build destination/place detail and listing pages from published data | TDP-123, TDP-126 | FR-01, BR-01/02 | TC-FR-01 | L | Open |
| TDP-131 | Implement normalized search, filters and bounded pagination | TDP-130 | FR-02, BR-13 | TC-FR-02-01/02/03 | L | Open |
| TDP-132 | Add Leaflet map panel, fixture/provider adapter and accessible fallback | TDP-130 | FR-03, BR-14, NFR-10 | TC-FR-03, TC-NFR-10 | M | Open |
| TDP-133 | Implement locale switch, metadata, canonical/hreflang, sitemap, robots | TDP-130 | FR-04, BR-15, NFR-07 | TC-FR-04, TC-NFR-07 | M | Open |
| TDP-134 | Add About, Privacy and Credits pages with published-only attribution | TDP-130 | FR-12, NFR-09 | Content/link checks | S | Open |

## M4 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â Accounts, favorites and deletion

| ID | Issue | Depends | Requirements | Planned tests | Size | Status |
|---|---|---|---|---|---|---|
| TDP-140 | Implement idempotent owner-only favorites with quota and unavailable state | TDP-121, TDP-130 | FR-06, BR-03/04/09 | TC-FR-06-01/02 | M | Open |
| TDP-141 | Implement profile display name and locale preference | TDP-121 | FR-14, BR-15 | TC-FR-14-01/02 | S | Open |
| TDP-142 | Implement verified account deletion, session revoke and deletion ledger | TDP-121 | FR-12, BR-11, NFR-06/09 | TC-FR-12-02, restore suppression | L | Open |

## M5 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â Trips and planner

| ID | Issue | Depends | Requirements | Planned tests | Size | Status |
|---|---|---|---|---|---|---|
| TDP-150 | Implement trip create/list/read/rename/delete with destination and date rules | TDP-121, TDP-130 | FR-07, FR-13, BR-05/06/11 | TC-FR-07, TC-FR-13 | L | Open |
| TDP-151 | Implement day/item add, move, reorder and remove with revision and locks | TDP-150 | FR-08, BR-03/07/09 | TC-FR-08-01/02/03 | L | Open |
| TDP-152 | Implement safe date changes with occupied-day rejection and overlap retention | TDP-151 | FR-09, BR-06/08 | TC-FR-09-01/02 | M | Open |
| TDP-153 | Build accessible planner UI, move controls and map/list fallback | TDP-151 | FR-03, FR-08, NFR-02/03/10 | Planner E2E/accessibility | L | Open |

## M6 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â Hardening and release readiness

| ID | Issue | Depends | Requirements | Planned tests | Size | Status |
|---|---|---|---|---|---|---|
| TDP-160 | Complete the reviewed catalog target or owner-approved reduced target | TDP-126, TDP-130 | BR-02, VAL-02 | Content review | L | Open |
| TDP-161 | Security hardening and negative tests | TDP-120ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œTDP-153 | NFR-01 | TC-NFR-01 | L | Open |
| TDP-162 | Accessibility audit and fixes in both locales | TDP-130ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œTDP-153 | NFR-02 | TC-NFR-02 | M | Open |
| TDP-163 | Performance and load measurement | TDP-130ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œTDP-153 | NFR-04, NFR-05 | TC-NFR-04/05 | M | Open |
| TDP-164 | Backup, restore, deletion-ledger replay and retention evidence | TDP-142 | NFR-06, NFR-09 | TC-NFR-06/09 | L | Open |
| TDP-165 | Full Must E2E matrix in fa/en and responsive widths | TDP-130ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œTDP-153 | All Must FR/NFR | RTM Must rows | L | Open |
| TDP-166 | Release documentation, smoke script and known-limitations report | TDP-165 | NFR-08 | Release checklist | M | Open |

## M7 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â Release (owner-gated)

| ID | Issue | Depends | Requirements | Exit evidence | Status |
|---|---|---|---|---|---|
| TDP-170 | Provision staging only after provider/budget/domain approval | M6 | NFR-06/08 | Authorized staging smoke | Blocked |
| TDP-171 | Production release after owner approval and all gates | TDP-170 | Release gate | Release report, rollback plan | Blocked |
| TDP-172 | Production rollback and isolated restore rehearsal | TDP-171 | NFR-06/08 | Timed recovery evidence | Blocked |

## Explicitly not in this backlog

- FR-15 drag-and-drop and other planner enhancements (Should).
- PR-12 sharing, collections, public profiles and public UGC.
- Sample itineraries.
- Payments, bookings, ads, routing, AI recommendations, native apps, multi-city trips.
- Any paid provider, domain purchase, account creation or public deployment.

## Issue workflow

- Use one active task, short-lived branch and conventional commit.
- Branch name: `feat/<issue>-<short-name>`, `fix/...`, `chore/...`, `docs/...`.
- Each issue records linked FR/BR/NFR/AC/TC, dependency, scope/non-scope,
  implementation checklist, commands actually run, evidence and status.
- A test not run is NOT RUN. Never mark a planned test PASS without evidence.
- Update this backlog and the RTM in the same change when scope or tests change.
