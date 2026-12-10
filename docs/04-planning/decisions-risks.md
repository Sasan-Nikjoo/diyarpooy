# Diyarpooy — Decisions, assumptions and risks

Revision: 0.3 | Status: living register

## Decision log

| ID | Decision | Status |
|---|---|---|
| D-001 | Iran geographic scope | Confirmed by owner |
| D-002 | Persian and English product | Confirmed by owner |
| D-003 | Hybrid discovery + planning | Confirmed by owner |
| D-004 | Curated public content | Confirmed by owner |
| D-005 | New independent brand | Confirmed by owner; see D-011 |
| D-006 | Portfolio goal; solo, 5–10h/week; no monetization | Confirmed by owner |
| D-007 | Next.js/NestJS and Iranian cloud | Confirmed direction; provider open |
| D-008 | PostgreSQL, modular monolith, locale prefixes, English docs | Proposed; design review needed |
| D-009 | Isfahan/Shiraz/Yazd and 30 attractions; manual single-city trips | Proposed; review needed |
| D-010 | Scrumban and 240–260h estimate | Proposed; re-estimate after spikes |
| D-011 | Brand name Diyarpooy / دیارپوی | Confirmed by owner, 2026-12-08; Persian-rooted identity aligned with discovery and travel |
| D-012 | Brand tagline, forest/teal palette, Inter/Vazirmatn and technical naming | Proposed; visual/accessibility review pending |
| D-013 | Requirements v0.3 elaboration: single-destination semantics, limits, atomic publication, basic profile settings | Proposed; Q-01–10 review and validation pending |

## Open decisions

Domain registration, name/trademark clearance and visual identity approval; first cities; default locale and calendar UX; map provider; content sources; authentication/recovery provider; cloud budget and staging strategy; code license and privacy policy; final architecture and numeric limits. Record rationale and trade-offs before selecting.

## Risk register

| ID | Risk | Severity | Mitigation / trigger |
|---|---|---|---|
| R-01 | Scope/time overruns | High | Freeze must-haves; if milestone misses capacity, cut optional features |
| R-02 | Bilingual content workload | High | Sample 5 places first; cap launch catalog |
| R-03 | Copyright/incorrect data | High | Source/license review before publish; correction workflow |
| R-04 | Map/hosting inaccessible in Iran or abroad | High | Provider spike from both networks; fallback list |
| R-05 | Data loss or private trip leakage | High | Ownership tests, backups, restore rehearsal |
| R-06 | Date conversion / reorder errors | High | Dedicated unit and transactional tests |
| R-07 | Unknown monthly cost | Medium | Compare total cost before purchase; no paid services during early local work |
| R-08 | Brand collision | Medium | Screen name, domain, trademarks and repo before registration |

## Exit gate for Discovery

Review baseline with owner; record clearance evidence or explicitly defer registration; document user feedback, sample content, key technical spikes and a viable infrastructure path. Approve PRD scope before architecture implementation. No spikes, user tests, authoritative domain/trademark clearance, or deployments have been completed by this documentation package. Preliminary web screening is inconclusive; see the identity document.

Requirements-specific open decisions are tracked in the [validation gate](../03-requirements/requirements-validation.md). No baseline approval recorded.

## v0.4 supplement — proposed decisions and additional risks

D-014 (proposed): validate Q-01–10 using VAL-01–08 before baseline; see [decision review](../05-validation/decision-review.md). No owner approval. R-09: email delivery failure (high; local mail catcher, authorized external test, defer public signup if blocked). R-10: deleted data restored from backup (high; bounded expiry and restore suppression exercise). R-11: validation effort underestimated (medium; timebox and re-estimate M0).
