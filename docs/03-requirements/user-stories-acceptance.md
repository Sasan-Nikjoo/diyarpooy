# Diyarpooy — User stories and acceptance criteria

Revision: 0.3 | Status: draft for owner review | Target: v1.0 MVP | TDP-001


All Must stories are proposed for v1.0; US-15 is optional and not part of the release gate. Test IDs are planned scenarios, not executed results. Stories are vertical slices, not sprint commitments.

## US-01 — Browse published catalog
**Epic:** Discovery | **Priority:** Must | **Links:** PR-01, FR-01, UC-01
As a visitor, I want to browse published catalog so that I can discover Iran without registering.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-01-01 | Given published and draft records, when a guest opens listings or a direct slug, then only published records are returned; draft/unknown slug returns not-found. | TC-FR-01-01 — Integration |
| AC-01-02 | Given a published place, when a guest navigates from a destination, then the correct localized detail, category, credits and available visitor information are displayed without login. | TC-FR-01-02 — E2E |

## US-02 — Search and filter places
**Epic:** Discovery | **Priority:** Must | **Links:** PR-02, FR-02, UC-02
As a visitor, I want to search and filter places so that I can find relevant attractions efficiently.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-02-01 | Given Persian text with Arabic yeh/kaf variants, when equivalent queries are submitted, then the same matching published IDs are returned. | TC-FR-02-01 — Unit + integration |
| AC-02-02 | Given 25 matching places and page size 10, when paging a stable catalog, then results do not overlap and filters persist; invalid size above configured maximum is rejected. | TC-FR-02-02 — Integration + E2E |
| AC-02-03 | Given no match or API failure, when the search completes, then empty or retry state appears rather than a misleading successful result. | TC-FR-02-03 — E2E |

## US-03 — View places on a map
**Epic:** Maps | **Priority:** Must | **Links:** PR-03, FR-03, UC-03
As a traveler, I want to view places on a map so that I can understand where places are even if tiles fail.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-03-01 | Given valid and invalid coordinates, when rendering, then valid markers appear and invalid markers are excluded. | TC-FR-03-01 — Unit + E2E |
| AC-03-02 | Given tile service failure, when opening details or an owned trip, then names, addresses if available and ordered itinerary remain usable. | TC-FR-03-02 — E2E |

## US-04 — Switch language
**Epic:** Localization | **Priority:** Must | **Links:** PR-04, FR-04, UC-04
As a bilingual visitor or user, I want to switch language so that I can use the site in my preferred language.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-04-01 | Given a place or filtered listing in fa, when switching to en and back, then the same entity/filters remain and lang/dir match locale. | TC-FR-04-01 — E2E |
| AC-04-02 | Given a private screen, when locale changes, then authorization is unchanged and no missing translation keys appear in core flows. | TC-FR-04-02 — E2E |

## US-05 — Register, authenticate and recover account
**Epic:** Accounts | **Priority:** Must | **Links:** PR-05, FR-05, UC-05
As a traveler, I want to register, authenticate and recover account so that I can securely access and recover my private account.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-05-01 | Given valid registration and credentials, when signing in and out, then protected resources are accessible only during a valid session and replay after logout fails. | TC-FR-05-01 — Integration + E2E |
| AC-05-02 | Given recovery request, when using a valid single-use token before expiry, then password is reset and old sessions revoked; expired/reused token fails without account enumeration. | TC-FR-05-02 — Integration |
| AC-05-03 | Given repeated failed attempts, when configured limit is exceeded, then requests are throttled without revealing credentials. | TC-FR-05-03 — Security test |

## US-06 — Save and remove places
**Epic:** Favorites | **Priority:** Must | **Links:** PR-06, FR-06, UC-06
As a registered traveler, I want to save and remove places so that I can revisit places later.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-06-01 | Given the same user and place, when saving twice, then one favorite exists and removing it clears the saved state. | TC-FR-06-01 — Integration + E2E |
| AC-06-02 | Given user A and user B, when B attempts to read or mutate A’s favorites, then access is denied and A’s list is unchanged. | TC-FR-06-02 — Integration |

## US-07 — Create a private trip
**Epic:** Trips | **Priority:** Must | **Links:** PR-07, FR-07, UC-07
As a registered traveler, I want to create a private trip so that I can organize a journey by date.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-07-01 | Given same-day dates, when a trip is created, then exactly one day exists; a three-day inclusive range creates three days. | TC-FR-07-01 — Integration |
| AC-07-02 | Given reversed dates or >30 days (proposed), when submitting, then reject with no partial trip/day records. | TC-FR-07-02 — Unit + integration |
| AC-07-03 | Given equivalent Jalali and Gregorian input, when creating/viewing across locales, then stored ISO dates and day count remain identical. | TC-FR-07-03 — Unit + E2E |

## US-08 — Edit daily itinerary
**Epic:** Trips | **Priority:** Must | **Links:** PR-08, FR-08, UC-08
As a trip owner, I want to edit daily itinerary so that I can organize visits by day.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-08-01 | Given a two-day trip, when adding, reordering and moving an item, then reloading shows the exact resulting order and no duplicate position. | TC-FR-08-01 — Integration + E2E |
| AC-08-02 | Given foreign day/item IDs or stale edit revision, when a move is attempted, then reject and leave original records unchanged. | TC-FR-08-02 — Integration |
| AC-08-03 | Given a full destination day (proposed 20 items), when moving another item into it, then reject atomically. | TC-FR-08-03 — Integration |

## US-09 — Change trip dates safely
**Epic:** Trips | **Priority:** Must | **Links:** PR-08, FR-09, UC-09
As a trip owner, I want to change trip dates safely so that I can revise my plans without losing work.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-09-01 | Given an occupied last day, when shortening the range, then the edit is rejected and all days/items remain intact. | TC-FR-09-01 — Integration |
| AC-09-02 | Given removed days are empty and overlap exists, when dates change, then retained dates preserve items and new dates have empty days. | TC-FR-09-02 — Integration |

## US-10 — Create and publish bilingual content
**Epic:** Admin | **Priority:** Must | **Links:** PR-09, FR-10, UC-10
As a content administrator, I want to create and publish bilingual content so that visitors see complete trustworthy information.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-10-01 | Given missing fa/en required fields or image/source credit, when publishing, then reject and leave public catalog unchanged. | TC-FR-10-01 — Integration |
| AC-10-02 | Given a complete valid draft, when admin publishes, then both locale pages become accessible; a regular user cannot perform publication. | TC-FR-10-02 — Integration + E2E |
| AC-10-03 | Given a published record, when an invalid edit is submitted, then previous valid public content remains visible. | TC-FR-10-03 — Integration |

## US-11 — Unpublish content
**Epic:** Admin | **Priority:** Must | **Links:** PR-09, FR-11, UC-11
As a content administrator, I want to unpublish content so that incorrect content is removed without losing private plans.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-11-01 | Given a saved place referenced in a trip, when admin unpublishes it, then direct public URL/search/sitemap no longer expose it; the trip retains the item with unavailable notice. | TC-FR-11-01 — Integration + E2E |
| AC-11-02 | Given a destination with published children, when unpublish requested, then reject without partial changes. | TC-FR-11-02 — Integration |

## US-12 — Use recoverable localized UI and request account deletion
**Epic:** Quality | **Priority:** Must | **Links:** PR-10, FR-12, UC-12
As a site user, I want to use recoverable localized ui and request account deletion so that I can recover from errors and exercise control over my data.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-12-01 | Given a failing API or empty list, when a core page loads, then localized retry or empty state appears in both languages. | TC-FR-12-01 — E2E |
| AC-12-02 | Given an authenticated owner with verified deletion request, when deletion is completed, then sessions, favorites and trips are removed or inaccessible pending documented backup expiry; another user cannot request deletion for the owner. | TC-FR-12-02 — Integration + manual |

## US-13 — List, rename and delete owned trips
**Epic:** Trips | **Priority:** Must | **Links:** PR-07, FR-13, UC-13
As a trip owner, I want to list, rename and delete owned trips so that I can maintain my own plans.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-13-01 | Given trips of two users, when listing or opening by ID, then only owned trips can be viewed/modified. | TC-FR-13-01 — Integration |
| AC-13-02 | Given an owned trip with items, when deletion is cancelled then confirmed, then cancellation preserves data and confirmation removes trip/days/items but not favorites. | TC-FR-13-02 — Integration + E2E |

## US-14 — Manage basic profile settings
**Epic:** Accounts | **Priority:** Must | **Links:** PR-05, FR-14, UC-14
As a registered user, I want to manage basic profile settings so that I can personalize my account.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-14-01 | Given a valid display name and locale preference, when saved and reloaded, then values persist. | TC-FR-14-01 — E2E |
| AC-14-02 | Given another account ID or unsupported locale, when updating settings, then reject without mutation. | TC-FR-14-02 — Integration |

## US-15 — Use enhanced planner controls
**Epic:** Trips | **Priority:** Should | **Links:** PR-11, FR-15, UC-15
As a trip owner, I want to use enhanced planner controls so that I can arrange visits efficiently with accessible controls.

| Acceptance ID | Given / When / Then | Planned verification |
|---|---|---|
| AC-15-01 | Given a valid move, when using drag and drop or keyboard controls, then both produce equivalent persisted ordering. | TC-FR-15-01 — E2E + accessibility |
