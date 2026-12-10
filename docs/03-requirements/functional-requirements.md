# Diyarpooy — Functional requirements

Revision: 0.3 | Status: draft for owner review | Target: v1.0 MVP | TDP-001


IDs FR-01–12 are retained from v0.2; FR-13–15 refine existing scope, not a new product direction. FR-15 is optional. FR-16 is not allocated. PR-12 and sample itineraries are deferred; no implementation acceptance criteria until approved.

| ID | Parent | Priority | Requirement | Use case | Story |
|---|---|---|---|---|---|
| FR-01 | PR-01 | Must | The system shall expose only published destinations and attractions in both locales, addressable by stable slug. | UC-01 | US-01 |
| FR-02 | PR-02 | Must | The system shall validate search, destination/category filters and bounded pagination, normalize common Persian/Arabic letter variants, and return a deterministic published result set. | UC-02 | US-02 |
| FR-03 | PR-03 | Must | The system shall validate coordinates and display markers for the selected public place or authorized itinerary, with a text/list fallback independent of map tiles. | UC-03 | US-03 |
| FR-04 | PR-04 | Must | The system shall support fa/en routes, localized UI and published content, correct lang/dir, and preserve the logical page and applicable filters on locale switch. | UC-04 | US-04 |
| FR-05 | PR-05 | Must | The system shall support account registration, authentication, logout and secure recovery; revoked sessions shall not authorize subsequent requests. | UC-05 | US-05 |
| FR-06 | PR-06 | Must | The system shall enforce unique user/place favorites and owner-only access to the saved list; repeated saves shall not create duplicates. | UC-06 | US-06 |
| FR-07 | PR-07 | Must | The system shall create a private trip with a name, one published destination, valid inclusive date-only range and corresponding days. | UC-07 | US-07 |
| FR-08 | PR-08 | Must | The system shall add, remove, reorder and move itinerary items within or across days atomically; reject unauthorized, cross-trip and stale edits. | UC-08 | US-08 |
| FR-09 | PR-08 | Must | The system shall reject date-range changes that remove occupied days until the user resolves those items; retain items on unchanged calendar dates and create/remove empty days atomically. | UC-09 | US-09 |
| FR-10 | PR-09 | Must | The system shall restrict content writes to administrators, support drafts for destinations/categories/places and validate required translations, relationships, sources and media credits before publication. | UC-10 | US-10 |
| FR-11 | PR-09 | Must | The system shall remove unpublished content from public pages, search, maps and sitemap, while preserving references in existing private itineraries with a minimal unavailable notice. | UC-11 | US-11 |
| FR-12 | PR-10 | Must | The system shall provide localized errors, loading/empty states, privacy notice and a documented account deletion flow with ownership verification. | UC-12 | US-12 |
| FR-13 | PR-07 | Must | The system shall list and retrieve only owned trips, allow editing title and deleting a trip after explicit confirmation; date edits follow FR-09. | UC-13 | US-13 |
| FR-14 | PR-05 | Must | The system shall allow a user to view and edit their own display name and language preference; email change and avatar upload are deferred (proposed). | UC-14 | US-14 |
| FR-15 | PR-11 | Should | If PR-11 is selected for delivery, the system shall support drag-and-drop reordering with equivalent keyboard/button controls and the same FR-08 validation. | UC-15 | US-15 |
