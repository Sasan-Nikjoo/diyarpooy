# POC-01 execution record — VAL-03

Revision 0.5 | TDP-001 | 2026-12-08

Separate source artifact: `diyarpooy-poc-01.zip` (provided alongside this documentation archive). See its app README, test matrix and evidence template. Source is disposable and not the production repository. No requirements are approved by this activity.

# POC-01 evidence record — VAL-03

Prepared 2026-12-08 | Owner: project owner | Status: SOURCE PREPARED / EXECUTION PENDING

## Preparation evidence

Source, test cases, local fixture and documentation were created. Authoring runtime: Linux, Node v22.16.0, npm 10.9.2; pnpm absent. npm registry DNS resolution failed in this environment. No dependency installation, lockfile generation, lint/typecheck with resolved types, Next build, browser execution or real map access was completed. Syntax-only TypeScript transpilation of 11 TS/TSX files returned zero syntax errors; JSON files parsed successfully. Do not interpret source review as runtime success. No cloud services bought or deployed.

## Execution evidence (fill after running)

- Date / commit SHA / artifact hash:
- OS / Node / npm / pnpm / resolved package versions / browser:
- Fixture mode / provider mode:
- Actual effort / cost:

| Check | Expected | Observed | Evidence path | Status |
|---|---|---|---|---|
| T01–T07 (attach HTML report) | All 10 test instances pass | — | — | NOT RUN |
| M01 | Keyboard / focus | — | — | NOT RUN |
| M02 | Marker/popup matches | — | — | NOT RUN |
| M03 | Layout / mixed-direction | — | — | NOT RUN |
| M04 Iran | Real map and fallback | — | — | NOT RUN |
| M04 outside Iran | Real map and fallback | — | — | NOT RUN |
| M05 | Terms, attribution, cost | — | — | NOT RUN |
| M06 | Build / lint / typecheck / smoke | — | — | NOT RUN |

## Provider record

Provider / URL: ___ | Policy and review date: ___ | Attribution: ___ | Permitted caching: ___ | Quota / costs: ___ | Keys/origin restrictions: ___ | SLA: ___ | Iran connectivity: ___ | Outside Iran connectivity: ___ | Risks: ___

## Decision recommendation

Q-03: open; evidence pending. Q-05: open; no production provider selected. VAL-03: not passed. Outcome: NOT RUN / PARTIAL / PASS / FAIL / BLOCKED (select after evidence). Issues: ___ | Follow-up: ___ | Owner review: ___

## Acceptance matrix

# POC-01 acceptance and test matrix

All statuses: NOT RUN. These spike IDs are separate from the 44 planned release tests in the canonical RTM.

| ID | Trace | Method | Expected result |
|---|---|---|---|
| T01 | FR-04 / Q-03 | E2E | Root defaults to fa; explicit en/fa overrides previous cookie; subsequent root uses last explicit locale; correct html lang/dir. |
| T02 | FR-04 / Q-03 | E2E | Stable ID/slug, localized name, both switch directions, duplicate query keys preserved. |
| T03 | FR-03 | E2E (both locales) | Five marker IDs match five list IDs, fixture loads and attribution visible. |
| T04 | FR-03 / NFR-10 | E2E | Tile error produces warning; map unmounts, five entries remain; manual retry recovers. |
| T05 | NFR-10 | E2E | Delayed tiles trigger 8s timeout; no automatic retry; list intact. |
| T06 | NFR-03 | E2E (3 widths, both locales) | No horizontal document overflow at 360/768/1440 px. |
| T07 | FR-01 / FR-04 | E2E | Invalid locale and unknown slug rejected (404). |
| M01 | NFR-02 | Manual | Keyboard can reach locale link, list, map controls, retry; focus visible, localized popup opens; list works with map unavailable. |
| M02 | FR-03 | Manual | All five names/coordinates match intended fixture and marker popups, zoom can separate nearby markers. |
| M03 | FR-04 / NFR-03 | Manual | Mixed Persian/Latin coordinate text is readable; check both locales at all widths. |
| M04 | FR-03 / NFR-10 / Q-05 | Manual | Real map from inside/outside Iran; visible attribution; block tiles and recover manually. |
| M05 | Q-05 | Terms review | Record provider policy date, tile URLs, permitted use, caching, quota/cost/SLA, attribution, key/origin requirements and restrictions. |
| M06 | NFR-08 | Commands | Lint, typecheck, production build and production smoke succeed; lockfile captured. |

10 Playwright test instances (T01, T02, T03 × 2, T04, T05, T06 × 3, T07). Full gate: all automated and applicable manual checks pass and provider terms/connectivity verified. If provider unavailable or unverified, record partial/blocked; do not mark VAL-03 passed.
