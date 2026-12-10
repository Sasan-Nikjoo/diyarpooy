# UI/UX specification — implementation-ready wireframe descriptions
Canonical page requirements; use localized route prefix /{locale}, not literal braces. No final Figma assets required: agent builds responsive UI from this specification. Brand palette is proposed, not user-approved visual design.

## Navigation and layout
Desktop max content width 1280px, centered; header brand + Explore + Destinations + language + saved/trips/account when signed in, login CTA otherwise. Mobile header with brand, language, accessible menu; do not hide language behind auth. Footer About, Privacy, Credits and language links. Public pages visual-first (photography, editorial cards); account/admin focus on functional controls. Main landmark, skip link, one h1; breadcrumb on detail. Public browse anonymous. Redirect auth-required actions to login with safe local return path; after login return to original page, ask user to retry mutation (no silent replay). Admin navigation role-based but server/API checks authoritative.

## Route and screen specification
| Path | Sections / primary actions | Edge states / acceptance |
|---|---|---|
| / | hero with search; curated destinations (3); selected published places; category shortcuts to Explore; CTA plan; footer | no fake rankings; missing catalog shows localized empty; search navigates with q |
| /explore | query field, city/category filters, count, 3-col cards, pagination; mobile filters disclosure | URL query source of truth; changing filter resets page; preserve query on locale switch; no result and retry distinct |
| /destinations | city cards with localized name/description/image, Explore link | published only; loading/empty/error |
| /destinations/[slug] | breadcrumb, gallery, overview, place cards with Explore prefilter, plan CTA | 404 draft/unknown; translated metadata; unavailable CTA handled |
| /places/[slug] | gallery + credits, name/category/destination, description, verified address/notes, map + text, save/add to trip | unknown hours/prices omitted; map failure list/address persists; sign-in prompt; add modal selects owned matching trip/day |
| /about, /privacy, /credits | project purpose, data practices and attribution, contact channel (owner-provided) | no fictional company claims; credits only published assets; privacy copy reviewed before release |
| /login | email/password, show password, forgot and register links | generic error, rate limit, disabled during submit, accessible labels |
| /register | display name, email, password, locale, privacy link | generic verification email notice and resend action; no session before verify |
| /verify-email | read token fragment client-side; explicit confirm | expired/replayed -> resend path; no secret in logs; no GET mutation |
| /forgot-password | email, submit | identical generic response for all accounts |
| /reset-password | new password, confirmation | token fragment, expired/reused error; success link login |
| /favorites | owned saved cards, remove action, pagination | empty CTA Explore; unavailable minimal label/no image/coords; remove still allowed |
| /trips | owned trip cards title, destination label, date range; new trip | empty CTA; private noindex; unavailable destination label |
| /trips/new | title, destination, start/end date, create | Jalali/Gregorian picker, dates inclusive, validation, no optimistic creation |
| /trips/[id] | title/date range edit, day tabs/list, ordered items, add/move/remove/up/down controls, map/list, delete confirmation | keyboard control and mobile layout; disabled limits; 409 refresh/retry; occupied days explain move/remove first; unavailable refs intact; success only after persistence |
| /settings | display name, language preference, email read-only, delete account | confirmation + reauth; localized errors; logout/redirect after deletion |
| /admin | content overview and links, no user private data | admin-only; counts actual data; not analytics |
| /admin/destinations, /admin/places, /admin/categories | table/list with search/status, create/edit, draft and published indicators | admin-only; pagination, errors, empty; no hard-delete action |
| /admin/{kind plural}/new or /[id] | identity fields on create; fa/en tabs with required markers; sources, images, localized alt, preview, save draft, publish/unpublish | immutable identity after create; incomplete draft allowed; publish blockers inline; stale edits retain local unsaved input, reload comparison; parent unpublish conflict |
| /admin/media | upload, licensed metadata, preview, selectable library | validate bytes/size/rights; no public draft image access; upload progress/errors |

## Core wireframes
```text
Desktop home: [Logo | Explore Destinations | FA/EN | Account]
[Full-width landscape + H1 + Search]
[Destinations: card | card | card]
[Categories] [Selected places grid] [Plan CTA] [Footer]
Desktop explore: [Title + search] [filters column | 3-column results + pagination]
Place detail: [Breadcrumb] [Hero gallery] [Title + save/add]
              [Overview + notes + credits | location map + text fallback]
Planner: [Trip name / dates / edit / delete]
         [Days navigation | ordered list + move controls | map]
Mobile: same logical order, single column; planner day selector above list; map after list.
Admin edit: [Status | Save draft | Publish] [Identity] [FA / EN] [Sources] [Media] [Preview]
```

## Interaction and accessibility
Every async view has skeleton/loading, empty, retry/error and success states; no fake success. Focus error summary after invalid submission, aria-live status for async changes; focus return after dialogs, Escape close, no destructive action on cancel. Keyboard accessible day reorder with buttons and move-to-day menu; no drag/drop in baseline. RTL mirrors layout via logical CSS, not geographic map, coordinate order, icons indicating geographic direction or Latin code. Use bdi/dir=auto for mixed text. Dates displayed localized, values ISO; test leap year and time zones. 360/768/1440 layouts, test 200% zoom, no document overflow. Images meaningful alt localized; decorative empty alt. Map list always present, status announcement/retry, accessible zoom. Do not rely on color only. Touch targets at least 44x44 preferred. No inaccessible hidden controls. Use approved contrast pairs.
