# Diyarpooy — Product requirements document (PRD)

Revision: 0.3 | Status: draft | Release: v1.0 MVP

## Goals and non-goals

Diyarpooy enables users to discover, save and plan in a single public bilingual product. Guests can explore without registration. Registered users manage private plans; administrators publish curated content. Exclude booking, payments, revenue, public user-generated content, group trips, automatic routing, live travel safety guidance and recommendation algorithms.

## Functional scope and acceptance

| ID | Priority | User need | Acceptance summary |
|---|---|---|---|
| PR-01 | Must | Browse public website | Home, destination listing and details, attraction details work in fa/en without login; unpublished items never appear |
| PR-02 | Must | Find relevant places | Search names in active language; filter by destination/category; paginated results with empty/error states |
| PR-03 | Must | See location | Detail page and itinerary show known coordinates; text/list fallback if map unavailable |
| PR-04 | Must | Switch language | Correct equivalent page, direction, labels, metadata and content; choice persists where appropriate |
| PR-05 | Must | Manage account | Register, log in, log out, recover access and delete account via documented process |
| PR-06 | Must | Save places | Add/remove favorite; no duplicates; saved list only visible to owner |
| PR-07 | Must | Create trip | Choose one launch destination, name and date range; reject invalid dates; list/delete own trips |
| PR-08 | Must | Plan each day | Add/remove places and move/reorder within/across days; persistence and safe date changes |
| PR-09 | Must | Curate content | Admin drafts, edits and publishes/unpublishes destinations, categories and attractions; translations, sources and media credit required |
| PR-10 | Must | Use site reliably | Responsive, accessible, SEO-ready public pages; secure private routes; documented deploy and recovery |
| PR-11 | Should | Improve planner UX | Drag-and-drop with keyboard/button alternative; sample itineraries if capacity permits |
| PR-12 | Could | Share plans and collections | Future feature; privacy model to be defined before implementation |

## Brand and localization cross-reference

Use Diyarpooy in English and دیارپوی in Persian. The [brand guidelines](../02-product/brand-guidelines.md) provide proposed design direction; they do not add new MVP features or supersede accessibility requirements.

## Proposed sitemap

Public: /[locale], /[locale]/explore, /[locale]/destinations, /[locale]/destinations/[slug], /[locale]/places/[slug], /[locale]/about, /[locale]/privacy, /[locale]/credits. Auth: /[locale]/login, /[locale]/register, /[locale]/forgot-password, /[locale]/reset-password. Private: /[locale]/trips, /[locale]/trips/new, /[locale]/trips/[id], /[locale]/favorites, /[locale]/settings. Admin: /[locale]/admin with destinations, places, categories and media sections. Public category pages and separate dashboard are optional. Route structure is a proposal.

## Release acceptance

At least one complete end-to-end journey in each locale; proposed catalog of 3 cities/30 places with verified credits; unauthorized actions denied; date/order tests pass; deployment and restore verified. See SRS for candidate measurable constraints. Feedback from prototype users informs scope before baseline approval.

## Detailed requirements and review

PR-01–12 are retained. The Must scope is unchanged; FR-13 and FR-14 elaborate trip lifecycle and basic account settings. FR-15 implements only the optional enhanced planner; sample itineraries and PR-12 are deferred. See [stakeholders](stakeholder-analysis.md), [proto-personas](user-personas.md), [journeys](user-journeys.md), [functional requirements](functional-requirements.md), [stories](user-stories-acceptance.md) and [validation](requirements-validation.md). No user research evidence is claimed.
