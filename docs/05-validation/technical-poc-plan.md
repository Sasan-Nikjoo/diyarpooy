# Diyarpooy — Technical proof-of-concept plan

Revision 0.4 | Planned experiments only; no code or deployment is included.

## Principles

Keep experiments disposable in an isolated `diyarpooy-spikes/` workspace (or a future `spike/*` branch); pin dependencies and record Node/pnpm/Docker/OS versions. Use Next.js, NestJS and PostgreSQL via local Compose; build minimal fixtures, not production UI, ORM schema or auth system. Use environment placeholders and .gitignore; keep secrets out of screenshots, logs and Git. Do not commit provider selection before results. Test with your own isolated service, use synthetic accounts and no third-party load testing.

## POC-01 — Localization and maps (VAL-03; 2–3h)

Hypothesis: locale-prefixed pages and markers can share a stable entity without coupling to a provider. Build a Next.js page `/[locale]/places/[slug]` with two message dictionaries, five fixture coordinates and a client-only map component. Try Leaflet + a permitted tile provider; compare Neshan SDK if documentation/key terms permit. Record provider license, attribution, allowed caching, key restrictions, browser origin restrictions, cost/limits. Test explicit URL precedence, root preference, mixed-direction text and 360/768/1440 layouts; switch locale with slug and query preserved. Block tile requests in browser devtools (not the provider) and confirm accessible list remains usable, no infinite retries. Check markers and map load via consenting testers inside/outside Iran. Pass: both locales correct, 5/5 valid marker/list matches, failure fallback, terms and connectivity documented. If provider unavailable, use mock tile failure and defer provider approval; not a full pass.

## POC-02 — Trip invariants and date conversion (VAL-04; 3–4h)

Hypothesis: one destination, date-only values and atomic order operations preserve data integrity. Use NestJS service/test controller and local PostgreSQL with synthetic User, Trip, TripDay, TripItem, Place and revision fields. Use an ISO date-only API and SQL DATE; choose/test Jalali conversion library during spike. Use transaction + row lock or optimistic concurrency with deterministic unique positions; compare complexity before selecting. No full Prisma or API design commitment.

| Case | Expected outcome |
|---|---|
| 1-day and 30-day inclusive trips | Success, correct number of days |
| End before start; 31 days; impossible date | Reject; no rows changed |
| Gregorian/Jalali round-trip including Nowruz, valid/invalid leap dates; test UTC and Asia/Tehran | Same ISO calendar date, no day drift |
| Add 20th item then 21st | First succeeds; second rejected with no partial write |
| Same place repeated; place outside destination or unpublished | Repeat allowed; invalid additions rejected |
| Move within a day and across days, target full | Valid positions stable and unique; full target unchanged |
| Shrink removing occupied day; shift with overlapping dates | Reject occupied removal; retain overlap and add empty dates |
| Two updates using same revision; simulated failure mid-write | At most one succeeds; stale conflict and full rollback |
| User B reads/writes User A's trip | Denied, no data leakage/change |

Pass: all critical cases pass locally; record automated test output, SQL constraints, before/after state and alternative designs. If library conversion differs, stop date rule implementation until resolved.

## POC-03 — Cloud vertical slice (VAL-05; 3–4h hands-on)

Hypothesis: a small Iranian hosting setup can serve both audiences and support repeatable release. First obtain quotes/terms for two candidates; use local Compose while awaiting approval. After budget approval, deploy minimal `/fa`, `/en`, `/health/live`, `/health/ready` and `/api/places` with synthetic DB data and one licensed/sample image. Use provider test domain, TLS, private DB, separate test credentials and CI-built image/version. Confirm image registry availability, build/runtime resources, allowed outbound connections, private DNS/DB and no exposed DB port. Test from consenting independent clients inside and outside Iran (no assumption that tool/browser equals Iranian access). Run migration on isolated DB, restart for persistence, deploy second image, roll back to compatible image; restore DB/media separately and record backup age/time. Destroy temporary resources or disable billing at end; document retained resources. Pass requires reachability, successful smoke tests, restore and cost under owner ceiling; pending ceiling or provider access => BLOCKED, never PASS. No actual provider/account created by this package.

## POC-04 — Authentication and mail (VAL-06; 2–3h)

Use a local mail catcher, synthetic accounts, secure password hashing and server-side session concept. Verify normalized email uniqueness, verification/reset token single-use and expiry, generic recovery response, login throttling, session revoke on logout/reset/deletion, origin/CSRF validation for cookie-authenticated writes and safe redirects. After explicit authorization, send five benign test messages (verification/reset) to consenting mailboxes across two providers; record delivery time, failures, SPF/DKIM/DMARC setup where applicable and costs. Candidate delivery gate 5/5 within five minutes; retry/fallback documented; not SLA. Never expose reset tokens in application logs. If email provider fails, keep local flow and defer public signup; do not bypass verification.

## POC-05 — Publication, privacy and quality (VAL-07; 3–4h)

Use two localized draft records and one published place with an existing itinerary reference. Reject missing translation/credit and unauthorized publish; simulate DB failure in promotion; old valid public version survives. Unpublish child before parent and preserve minimal unavailable marker for existing references. Create synthetic user and delete after re-auth; restore an older isolated backup and apply deletion suppression before serving; inspect logs for sensitive fields. Time basic read/search on owned local fixture: warm up then 10 VUs for 5 minutes, report p95, errors, CPU/RAM; compare candidate 500ms and <1% unexpected errors. Audit representative bilingual pages with axe, keyboard/focus and contrast; run mobile Lighthouse three times per locale (home/detail once available), report medians LCP/CLS and limitations. Full release WCAG/SEO/security/restore/load suite remains pending even if spike passes. If local shell lacks representative page/data, mark measurement deferred rather than invent numbers.

## Evidence record for each spike

`PoC ID | commit or artifact path | date | environment | input fixture | expected | observed | pass/fail/blocked | runtime/cost | screenshots/logs (redacted) | issue IDs | decision recommendation | next action`.

PoC code is not production-ready. Promote only after architecture review, clean implementation, code review and acceptance tests. Timebox each experiment; if time expires, capture partial evidence and unresolved risks instead of expanding scope.
