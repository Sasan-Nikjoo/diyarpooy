# Test strategy and release acceptance
Existing [RTM](../03-requirements/requirements-traceability-matrix.csv) is authoritative test trace: 44 planned rows including optional FR-15. All not executed in handoff. Agent adds tests for new working defaults without renumbering legacy IDs. FR-15 optional excluded from Must gate; record deferred, never pass. PR-12 deferred. Tests must cover both languages and representative negative cases; seed deterministic test data only.

## Test layers
Unit: date-only inclusive range, Jalali/Gregorian leap roundtrip, Persian normalization, DTO bounds, state and visibility policies, token expiry, ordering. Integration: real PostgreSQL, migrations, constraints, auth/session/CSRF, owner and role checks, rate limits, publication races/parent refs, media auth, quota races, concurrent trip edits and rollback, delete + ledger. E2E Playwright: guest browse/search/filter/locale, registration via Mailpit, favorites, private trip creation/reorder/cross-day/resize/delete, admin draft/publication, unavailable refs, error/empty states, map tile abort/timeout/retry. Both fa/en, 360/768/1440px, keyboard, 200% zoom. Use local fixture tiles in CI; no external map load test. Manual checks real map reachability inside/outside Iran and terms; actual mail to consenting test accounts; content rights review.

| Gate | Required evidence |
|---|---|
| Functional | All Must TC-FR rows pass; additional tests for verification expiry/replay, CSRF, quotas, invalid/unsupported upload, draft media leak, date/concurrent mutations and deletion restore |
| Accessibility | axe core routes both locales; no unresolved serious/critical, manual focus/keyboard/dialog/zoom/contrast; target WCAG 2.2 AA, not certification |
| Performance | mobile Lighthouse >=3 runs per locale per home/detail, record median LCP<=2.5s CLS<=0.1; field p75 LCP/CLS/INP when available. API k6 1m warm-up, 5m 10 VUs mix public read/search, p95<=500ms, unexpected error <1%; record hardware/dataset/network |
| Security | no unresolved high/critical findings, auth/CSRF/owner/publication negative tests pass, HTTPS, private DB/storage, no secrets/PII in logs |
| SEO | both locales canonical reciprocal hreflang, published-only sitemap, private noindex, real 404 for missing/draft |
| Recovery | daily backup target RPO<=24h, restore RTO<=4h; restore DB+media+ledger in isolated environment and prove deleted account does not return |
| Content | 3 cities/30 places target unless owner approves adjustment, reviewed fa/en, verified coordinates and source/license/attribution, no fixtures or unverified claims public |
| Operations | staging smoke and rollback verified; approved budget/domain/providers/privacy; public reachability tested; owner authorizes launch |

## Evidence record
For each test record ID, commit SHA, date, environment/package versions, command, expected, actual, status PASS/FAIL/BLOCKED/NOT RUN/DEFERRED and artifact path. No simulated evidence presented as production results. Capture screenshots and Playwright report, k6 metrics, migration/backup restore logs (redacted). Re-run relevant tests on changed code. Document known issues and owner-approved nonsecurity deviations; security/privacy/content-rights blockers remain. Final release report includes release SHA, changelog, URLs only if actually deployed, setup and recovery docs, limitations.
