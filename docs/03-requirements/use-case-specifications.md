# Diyarpooy — Use case specifications

Revision: 0.3 | Status: draft for owner review | Target: v1.0 MVP | TDP-001


Actors: Guest (public access), User (authenticated traveler), Admin (authorized curator). Admin is not implicitly entitled to other users’ private data. External map and recovery/email providers are supporting actors. See [use case diagram](use-case-diagram.md). Each numbered flow is a draft behavior contract, independent of API implementation.

## UC-01 — Browse published catalog
- Primary actor: Guest
- Trigger: actor opens a public catalog page.
- Preconditions: Published bilingual catalog exists.
- Success guarantee: No private state changes.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-01, FR-01; story US-01.

**Main success scenario**
1. Open home.
2. Browse destinations.
3. Open destination.
4. Open a place detail.

**Alternative / exception flows:** Unknown or unpublished slug: localized not-found; no draft data or draft image URL is disclosed.

## UC-02 — Search and filter places
- Primary actor: Guest
- Trigger: actor submits a search or changes filters.
- Preconditions: Catalog is available.
- Success guarantee: URL preserves selected filters; no state mutation.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-02, FR-02; story US-02.

**Main success scenario**
1. Enter search terms.
2. Apply filters.
3. Navigate to another page.

**Alternative / exception flows:** Empty results: localized empty state; invalid filter/page: validation error; unavailable API: retry state.

## UC-03 — View places on a map
- Primary actor: Guest / User
- Trigger: actor initiates view places on a map.
- Preconditions: Published place or owned itinerary is available.
- Success guarantee: No location history stored.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-03, FR-03; story US-03.

**Main success scenario**
1. Open place or trip map.
2. Render markers.
3. Select a marker and inspect label.

**Alternative / exception flows:** Missing/invalid coordinates: omit marker and show available textual information; tile failure: retain accessible list.

## UC-04 — Switch language
- Primary actor: Guest / User / Admin
- Trigger: actor initiates switch language.
- Preconditions: A supported route is open.
- Success guarantee: Locale preference persists where applicable; private data unchanged.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-04, FR-04; story US-04.

**Main success scenario**
1. Choose other language.
2. Load equivalent entity or screen.
3. Render localized labels and metadata.

**Alternative / exception flows:** Unsupported locale: documented not-found or canonical redirect; unavailable private resource remains denied; never expose unpublished translations.

## UC-05 — Register, authenticate and recover account
- Primary actor: Guest / User
- Trigger: actor initiates register, authenticate and recover account.
- Preconditions: Guest has access to registration/login; recovery channel is available for reset.
- Success guarantee: Account persists; session is granted or revoked as appropriate.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-05, FR-05; story US-05.

**Main success scenario**
1. Register with unique email.
2. Sign in.
3. Access a protected page.
4. Sign out.
5. Request and complete recovery if needed.

**Alternative / exception flows:** Duplicate/invalid registration or incorrect credentials: safe localized response; expired/used token rejected; rate limits applied.

## UC-06 — Save and remove places
- Primary actor: User
- Trigger: actor initiates save and remove places.
- Preconditions: Authenticated user and published place.
- Success guarantee: Only owner favorites change.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-06, FR-06; story US-06.

**Main success scenario**
1. Save place.
2. Open saved list.
3. Remove place.

**Alternative / exception flows:** Guest is directed to authentication; unavailable place cannot be newly saved; existing unavailable entry has safe notice or removal.

## UC-07 — Create a private trip
- Primary actor: User
- Trigger: actor initiates create a private trip.
- Preconditions: User is authenticated; destination published.
- Success guarantee: Trip belongs to creator; all days created atomically.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-07, FR-07; story US-07.

**Main success scenario**
1. Enter title, destination, start and end.
2. Validate.
3. Create trip and day records.
4. Open planner.

**Alternative / exception flows:** Invalid date/range/destination or exceeded limit: localized error and no partial trip.

## UC-08 — Edit daily itinerary
- Primary actor: User
- Trigger: actor initiates edit daily itinerary.
- Preconditions: User owns trip; target day belongs to trip; selected place is published in trip destination for new additions.
- Success guarantee: Order is unique/deterministic; items remain in valid days.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-08, FR-08; story US-08.

**Main success scenario**
1. Select day.
2. Add place.
3. Move/reorder by buttons or equivalent keyboard-accessible control.
4. Persist and reload.
5. Remove item.

**Alternative / exception flows:** Foreign IDs, out-of-range order, capacity or stale revision: reject with no partial update and refresh guidance.

## UC-09 — Change trip dates safely
- Primary actor: User
- Trigger: actor initiates change trip dates safely.
- Preconditions: User owns trip.
- Success guarantee: No silent itinerary loss.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-08, FR-09; story US-09.

**Main success scenario**
1. Edit dates.
2. Compare old and new ranges.
3. Validate limits and affected days.
4. Persist new dates and days.

**Alternative / exception flows:** If any removed day contains items, show affected dates and require explicit move/remove before retry; stale change rejected.

## UC-10 — Create and publish bilingual content
- Primary actor: Admin
- Trigger: actor initiates create and publish bilingual content.
- Preconditions: Authorized admin; source and licensed media available.
- Success guarantee: Only validated published content becomes publicly visible.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-09, FR-10; story US-10.

**Main success scenario**
1. Create/edit draft.
2. Enter both locales and shared fields.
3. Attach source and media.
4. Review.
5. Publish.

**Alternative / exception flows:** Missing translation, invalid coordinates, missing credits or unpublished parent: reject publication; non-admin writes denied. Editing an already published record uses atomic validated replacement, not public partial drafts (proposed).

## UC-11 — Unpublish content
- Primary actor: Admin
- Trigger: actor initiates unpublish content.
- Preconditions: Admin authorized; content published.
- Success guarantee: Existing trips remain intact; no unpublished descriptive content exposed.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-09, FR-11; story US-11.

**Main success scenario**
1. Select record.
2. Inspect affected references.
3. Confirm unpublish.
4. Invalidate public visibility.

**Alternative / exception flows:** Destination with published children: reject until children unpublished (proposed); no hard delete if referenced.

## UC-12 — Use recoverable localized UI and request account deletion
- Primary actor: Guest / User
- Trigger: actor initiates use recoverable localized ui and request account deletion.
- Preconditions: User has a valid account for deletion; public privacy notice is available.
- Success guarantee: Account access revoked on completed deletion; private data removed per approved policy.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-10, FR-12; story US-12.

**Main success scenario**
1. Read privacy notice.
2. Open settings.
3. Verify identity and request deletion.
4. Receive confirmation and stated processing terms.

**Alternative / exception flows:** Invalid verification denied; processing failure retains request status or clear retry; no disclosure of account details.

## UC-13 — List, rename and delete owned trips
- Primary actor: User
- Trigger: actor initiates list, rename and delete owned trips.
- Preconditions: Authenticated user; trip exists for edit/delete.
- Success guarantee: Deletion removes trip, days and items atomically; favorites unaffected.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-07, FR-13; story US-13.

**Main success scenario**
1. Open My Trips.
2. Select a trip.
3. Rename or confirm deletion.

**Alternative / exception flows:** Foreign or missing ID denied/not-found; cancelled delete leaves all records unchanged; destination change deferred (proposed).

## UC-14 — Manage basic profile settings
- Primary actor: User
- Trigger: actor initiates manage basic profile settings.
- Preconditions: Authenticated user.
- Success guarantee: Only owner profile settings change.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-05, FR-14; story US-14.

**Main success scenario**
1. Open settings.
2. Edit supported fields.
3. Save and reload.

**Alternative / exception flows:** Invalid fields or foreign user ID rejected.

## UC-15 — Use enhanced planner controls
- Primary actor: User
- Trigger: actor initiates use enhanced planner controls.
- Preconditions: FR-08 implemented; owner approves optional scope.
- Success guarantee: Same persistent result as core controls.
- Minimum guarantee: unauthorized/invalid actions make no unintended changes.
- Requirements: PR-11, FR-15; story US-15.

**Main success scenario**
1. Drag item to new position or day.
2. Save.
3. Use keyboard alternative.

**Alternative / exception flows:** Invalid or stale change follows FR-08.
