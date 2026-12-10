# Diyarpooy — Delivery roadmap and initial backlog

Revision: 0.3 | Status: proposed | Capacity: 5–10 hours/week

## Milestones (planning estimate only)

| Milestone | Outcome | Hours |
|---|---|---:|
| M0 Discovery and validation | Identity clearance, source/map/cloud spikes, user feedback | 12 |
| M1 Requirements and design | Reviewed PRD/SRS, ERD, UX and architecture ADRs | 32 |
| M2 Engineering foundation | Repository, monorepo, Docker, CI, locale shell | 16 |
| M3 Public discovery | Bilingual catalog, search, details, maps | 45 |
| M4 Accounts and favorites | Auth and owner-scoped saves | 24 |
| M5 Trip planner | Date rules, itinerary ordering, persistence | 35 |
| M6 Content administration | Draft/publish workflow and curated bilingual data | 32 |
| M7 Quality and release | Accessibility, security, E2E, CI/CD, staging, backup/restore | 34 |
| Buffer | Rework and uncertainty | 20 |
| Total | Provisional | 250 |

24–52 weeks for the wider 240–260h estimate. At 7.5h/week, 250h is ~34 weeks rounded up. Re-estimate after M0. Content work and tests run alongside features. A minimal vertical slice can be deployed earlier than the full release.

## Sprint 00 — proposed next 5–10 hours

| ID | Task | Estimate | Done when |
|---|---|---:|---|
| DISC-01 | Review document baseline | 0.5h | Decisions and open assumptions corrected |
| DISC-02 | Record approved name and verify domain/name clearance | 1h | Name selected; evidence of registration/clearance checks recorded or blocker documented |
| DISC-03 | Draft sample bilingual content for 3 attractions | 2h | Sources, credits and translations documented |
| DISC-04 | Locale/map proof of concept | 2h | RTL/LTR and marker fallback evidenced |
| DISC-05 | Initial cloud comparison | 1h | Candidate plans, limits and cost captured |
| DISC-06 | Weekly review and replan | 0.5h | Next tasks and evidence recorded |

Total 7h; at 5h defer cloud comparison and remaining spike work. A separate later task expands sample dataset to five for VAL-02 and performs full cloud deployment validation.

## Initial product backlog (not sprint commitment)

| Epic | Story | Requirement |
|---|---|---|
| Discovery | Browse city/attraction pages as a guest | PR-01 |
| Search | Search and filter catalog | PR-02 |
| Maps | View attraction pins and itinerary pins | PR-03 |
| Localization | Switch locale without losing context | PR-04 |
| Account | Register, sign in/out, recover access | PR-05 |
| Favorites | Save and remove an attraction | PR-06 |
| Trips | Create a trip with validated date range | PR-07 |
| Trips | Add/reorder/move itinerary items | PR-08 |
| Admin | Review and publish bilingual content | PR-09 |
| Operations | Deploy and restore a release | PR-10 |

## Scrumban working rules

Backlog → Ready → In Progress → Review/Test → Done. WIP limit 1 active implementation task; weekly planning/review. Prefer small issues with acceptance criteria and an estimate. Definition of Done: criteria met, lint/typecheck/build and relevant tests pass, security/localization checked, docs updated, reviewed PR merged. GitHub Flow with short-lived branches; no direct main changes after baseline setup. Final protections depend on repository plan. No GitHub resources have been created.

## Requirements v0.3 refinement

The [story catalog](../03-requirements/user-stories-acceptance.md) supersedes the earlier high-level story list for requirements traceability. US-01–14 are Must candidates; US-15 is optional. This is not a committed sprint backlog. Break stories into small tasks after architecture and sizing. Review the [baseline gate](../03-requirements/requirements-validation.md) before committing MVP scope. The 250h allocation remains a provisional estimate; no additional project hours are silently committed.

## v0.4 validation replan (supersedes earlier Sprint 00)

20–28h planned validation effort, excluding external waiting and full release testing. Earlier M0 allowance was 12h; if all other estimates remain unchanged, provisional total becomes 258–266h, before further evidence-based replanning. Do not double count. Week 1: Q review, participant recruitment/interviews and five content samples as capacity permits; Week 2: locale/map and trip/date spike; Week 3: auth/email, provider quotes/authorized test and quality checks; Week 4 as needed: remaining tests and review. At 5h/week spread tasks over up to six weeks, WIP 1. See [validation plan](../05-validation/validation-plan.md).
