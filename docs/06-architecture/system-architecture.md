# System architecture / ADR register
Status: working design; see implementation-baseline.md.

## Context and containers
```mermaid
flowchart LR
  Guest[Guest / Traveler / Curator] --> Edge[HTTPS reverse proxy]
  Edge -->|pages| Web[Next.js App Router]
  Edge -->|/api/v1| API[NestJS modular monolith]
  Web -->|internal HTTP| API
  API --> DB[(PostgreSQL)]
  API --> Media[(Private S3-compatible storage)]
  API --> Mail[SMTP / local Mailpit]
  Guest -->|map tiles only| Tiles[Configured map provider]
  API --> Logs[Structured logs / health]
```
Browser never reaches DB or storage credentials. No private itinerary IDs or user data sent to tile vendor; tiles may reveal approximate viewed area and IP, disclose in privacy notice. Edge forwards trusted proxy headers; do not trust arbitrary client forwarding. Production DNS/TLS only after authorization. Admin uses same web deployment and role gates, not separate app. API is sole write authority; web never directly accesses DB.

## Modules and boundaries
| Nest module | Owns | Dependencies |
|---|---|---|
| Auth | Credentials, sessions, tokens, mail verification/recovery, anonymous CSRF | Users, mail, rate limit |
| Users | Profile, account deletion | Auth orchestration, favorites/trips deletion via transaction, deletion ledger |
| Catalog | Destinations/categories/places and published projection, search | DB, media metadata |
| AdminContent | Drafts, publication, unpublication | Catalog policy, media, authorization |
| Media | Validation, object upload, serving authorized media, provenance | Storage adapter, catalog references |
| Favorites | Owner/place unique association | Catalog visibility |
| Trips | Trips, days/items, revision, date and order rules | Catalog visibility, user authorization |
| Platform | Config, CSRF, errors, request IDs, rate limits, health, logging | Infrastructure |

Each module has controller, service/domain logic, repository/adapter, DTOs and tests. No circular imports or cross-module table writes except explicitly coordinated transactional lifecycle operations. Use PostgreSQL transactions across modules when invariants cross boundaries. Transport DTOs separate from entities and public projections; never serialize ORM rows directly. Keep modules cohesive; no generic repository abstraction for its own sake.

## Web architecture
Server Components for public catalog, layout, metadata and detail; explicit locale from route. Client components for language selection, map, forms, favorites, planner and admin interactive actions. Server-side fetch uses API_INTERNAL_URL and locale query; only forward authenticated cookie for protected requests, never cache private responses. Browser queries relative /api/v1; use typed fetch client plus TanStack Query, invalidate owned queries after confirmed mutations; clear cache on logout. No optimistic destructive or reorder updates in MVP. Route layouts: localized public/auth/account/admin, with server checks for private screens and API enforcement for every request. Next proxy only locale routing; not auth boundary. Locale switch preserves path, query and fragment where relevant; refuse unsafe return URLs. No persistent shared cache until invalidation tested; robots, sitemap from published catalog. Static immutable assets may cache. Leaflet lazy client import, dispose on unmount, 8s initial timeout, tile error -> list + retry; no automatic retry storm. Fixture tiles for CI; no route optimization.

## Domain write sequences
Trip mutation: authenticate -> check owner and If-Match -> lock trip row -> compare revision -> lock/read relevant catalog rows in consistent order -> validate destination/publication and capacity -> change rows, normalize positions -> increment revision -> commit -> return new projection. If conflict, UI reloads latest and asks user to retry; no automatic overwrite. Unpublish: lock catalog identity -> reject published child refs -> atomically clear published pointer -> return; existing references keep IDs and unavailable labels. New additions and unpublish must serialize using catalog locks (consistent order); deadlock retries bounded or return conflict. Account deletion: verify password/CSRF -> durable deletion marker in independent restricted ledger -> delete owned data transactionally and revoke sessions -> report success only after commit; if marker recorded but delete failed, retry deletion via recovery runbook before claiming success.

## ADR decisions (proposed implementation defaults)
| ADR | Choice | Alternative rejected / revisit trigger |
|---|---|---|
| ADR-001 | Modular monolith + Next separate web | Microservices increase solo ops; revisit measured independent scaling need |
| ADR-002 | PostgreSQL + Prisma + SQL constraints | NoSQL loses straightforward relational constraints; revisit only with evidence |
| ADR-003 | Same-origin proxy + opaque DB sessions | JWT refresh/token complexity and CORS; revisit if native clients required |
| ADR-004 | Published snapshot + editable draft | Mutating live records risks incomplete translations; revisit if editorial team needs full version workflow |
| ADR-005 | Manual day/order + trip revision and row lock | Auto-routing and CRDT complexity deferred |
| ADR-006 | next-intl, stable slug, date-only | Cookie-only language poor linkability; timestamps cause date drift |
| ADR-007 | Leaflet and map adapter | Vendor-specific coupling; provider selected after proof |
| ADR-008 | One-instance Compose target | PaaS alternative if ops/budget evidence better; no purchase without owner |
| ADR-009 | No cache for mutable public data initially | ISR/CDN invalidation complexity; revisit if performance measured insufficient |
| ADR-010 | Private object storage, validated mediated assets | Public buckets leak draft media; signed/CDN alternative only with visibility controls |

## References (implementation guidance, not test evidence)
- https://nextjs.org/docs/app/getting-started/proxy and https://nextjs.org/docs/app/guides/self-hosting
- https://docs.nestjs.com/techniques/validation and https://docs.nestjs.com/security/authentication
- https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- https://www.postgresql.org/docs/16/explicit-locking.html
- https://next-intl.dev/docs/routing/setup ; https://leafletjs.com/reference.html ; https://operations.osmfoundation.org/policies/tiles/
