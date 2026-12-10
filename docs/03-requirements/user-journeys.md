# Diyarpooy — User journey maps

Revision: 0.3 | Status: draft for owner review | Target: v1.0 MVP | TDP-001

## J-01 — Discover and save (PER-01 / PER-02)

| Stage | Action / touchpoint | Need / likely friction | Product response | Evidence / requirement |
|---|---|---|---|---|
| Discover | Land on home via search or link | Know what the site offers | Public home, localized navigation | Open without login; PR-01,04 |
| Explore | Search/filter destinations and places | Relevant results; variant spellings | Search, filters, pagination | Find specified place; PR-02 |
| Evaluate | Read place detail, map, credits | Trust information; map may fail | Source and last checked where applicable; text fallback | Locate place without tiles; PR-03,09 |
| Save | Select favorite | Login interruption | Clear login prompt and return to same safe internal page; user repeats save if needed | One saved record; PR-05,06 |
| Return | Open favorites in either locale | Preserve context | Private saved list, locale switch | Same saved IDs; PR-04,06 |

## J-02 — Plan a journey (PER-02 / PER-03)

| Stage | Action | Friction | Product response | Evidence / requirement |
|---|---|---|---|---|
| Create | Choose destination, dates and name | Wrong calendar or range | Date validation and inclusive days | Correct day count; PR-07 |
| Build | Add published places to each day | Unclear order / too many items | Explicit day and position; limits | Items persist; PR-08 |
| Refine | Move/reorder or remove visits | Stale updates or keyboard barriers | Atomic move and accessible controls | No loss/duplicate; PR-08,10 |
| Revise | Shorten trip | Accidental deletion | Show occupied affected dates and reject until resolved | Preserve data; PR-08 |
| Revisit | Reload and switch locale | Lost state, unavailable map or place | Private list fallback and unavailable notice | Same stored dates and order; PR-03,04,08,09 |

## J-03 — Curate a destination (PER-04)

| Stage | Action | Friction | Product response | Evidence / requirement |
|---|---|---|---|---|
| Collect | Source facts and imagery | Unclear rights or stale info | Source and credit fields; manual review | VAL-02; PR-09 |
| Draft | Enter both translations and categories | Missing content | Localized validation, draft-only visibility | FR-10 |
| Publish | Review and confirm | Accidental incomplete public pages | Atomic validation and publication | Both locale pages visible; FR-10 |
| Maintain | Correct or unpublish | Referenced private trips | Preserve references, invalidate public cache/index | FR-11 |

Journey acceptance is task completion, not a conversion/revenue metric. Measure observed task completion in prototype review; targets not yet validated. No routing, booking, public sharing or user reviews in these journeys.
