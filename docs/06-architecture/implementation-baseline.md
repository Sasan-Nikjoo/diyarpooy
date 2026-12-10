# Implementation baseline — proposed engineering defaults
Status: ready for local implementation planning, conditional on owner acceptance; not a validated or formally approved requirements baseline.

## Confirmed owner decisions
Iran-focused public site, bilingual fa/en, hybrid discovery and planning, curated public content, Diyarpooy name, no monetization, Next.js + NestJS, portfolio/learning goal, solo capacity 5–10 h/week. Public browsing requires no account. All private trips/favorites owner-only. Admin is a content role, not access to private user data.

## Adopted working defaults (Q-01–10)
| Q | Default for implementation | Gate / change authority |
|---|---|---|
| Q-01 | Isfahan, Shiraz, Yazd; 10 places each, 6 categories, 2 reviewed translations; 1–3 licensed images per place; curated data not invented | Owner may reduce catalog target after 5-item time study; production content quality mandatory |
| Q-02 | Single immutable destination, inclusive 1–30 days, max 20 items/day, 50 trips/user, 500 favorites/user, repeats allowed, private; reject occupied removed dates; preserve overlapping calendar dates | PoC with DB locking, boundaries, concurrency; owner approval to alter caps |
| Q-03 | /fa and /en, default fa, explicit locale > locale cookie > default; stable ASCII slug, preserve all query keys; Jalali display/input in fa, Gregorian en, ISO date-only storage | POC-01 plus calendar roundtrip and leap tests; no silent untranslated publication |
| Q-04 | Email/password, email verification before login, single-use recovery, Argon2id, DB-backed opaque sessions; local mail catcher | Mail delivery and security PoC; real email provider credentials and cost need approval |
| Q-05 | Local Docker Compose; Leaflet with configurable tile provider; local fixture in CI; target single Iranian Linux VPS + Compose, S3-compatible private media, managed services alternative | Verify provider terms, maps, connectivity, budget, CI, backup and email before selection/purchase. VPS sizing target 4 GiB, not measured |
| Q-06 | Admin-only drafts, atomic publish of complete fa/en version with provenance and media; public reads only published snapshots; unpublish retains minimal private references | Test publication/unpublication/integrity; no unreviewed translation fallback |
| Q-07 | Verified self-deletion transaction, revoke sessions; active data removed within 24h (normally synchronous); backups <=30d, operational logs 14d, security logs 30d; off-restore deletion ledger | Actual provider retention and legal/privacy review before public launch |
| Q-08 | NFR-01–10 candidate targets, INP <=200ms p75 when field data; 1 MiB JSON, 5 MiB image, pagination 12/max50, account + IP rate limits | Measure rather than assert; document deviations; security/privacy blockers not waived |
| Q-09 | FR-01–14 Must; FR-15 drag/drop and PR-12 sharing deferred. Keyboard/button moves required | No optional work until owner approval |
| Q-10 | Diyarpooy, forest/teal/ivory brand, Inter/Vazirmatn, original SVG mark direction; suggested .ir/.com unverified | Final rights, domain, accessibility, legal, pricing and purchase approval before public release |

## Additional implementation choices
- UUIDs; PostgreSQL 16+ supported major (target 16), Prisma ORM with reviewed SQL migrations/parameterized transaction locking. pnpm 10, Node 22 LTS, Next 16, React 19, TypeScript 5, NestJS supported compatible major (target 11), Express adapter, Tailwind CSS 4, next-intl 4, Leaflet 1.9, Zod on web forms, class-validator DTOs in API, TanStack Query for private interactive queries. Pin exact supported patched versions at setup, no latest/canary assumption. No Redis, queue, PostGIS, Elasticsearch or microservices for MVP.
- Same origin public /api/v1 routed by reverse proxy to Nest; Next SSR calls private API origin. No browser cross-origin cookies. Session cookie host-only path /, secure in HTTPS, HttpOnly, SameSite=Lax. CSRF token header + Origin check on unsafe requests (including anonymous auth). Details in security spec.
- No separate user dashboard, contact form, user management CRUD, public profiles, category pages or sample itineraries required. Admin only content. Home has curated destinations and selected places; no fake popularity. About, privacy, credits pages included.
- Public data rendered dynamically without persistent caching initially to make unpublish deterministic; optimize measured bottlenecks later. Public image access gated by live published references; no stale CDN caching initially. All private data no-store/noindex.
- Locale preference stored in account plus client cookie; explicit route wins. Profile name 1–80 chars; trip title 1–100; email max 254; password 12–128 chars (allow paste/spaces, do not trim); search <=100 chars; no hidden login account enumeration. Stable slugs lower ASCII kebab case max 100.
- All mutating trip endpoints require expected revision (If-Match); revision increment once per committed operation. A stale mutation returns 409. Content writes use same revision strategy. Detailed rules in data/API specs.

## Authority and limitations
This document is the local implementation source of truth when older v0.3–v0.5 proposals differ. No new owner approvals, user interviews, live map/host checks, builds, tests, domain registration or legal compliance are claimed. External decisions remain gated; continue with local adapters, not fake production integration. Changes to owner-confirmed scope, thresholds, or providers affecting cost/privacy require review and ADR. Original files retained for history and traceability.
