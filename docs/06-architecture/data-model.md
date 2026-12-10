# Data model, ERD and transaction invariants
Reference schema: [schema-reference.sql](schema-reference.sql). SQL is design input, not an applied migration. Prisma schema/migrations generated and reviewed during implementation; retain SQL CHECK, composite FKs and deferrable ordering constraint through custom migrations. No destructive db push in production.

```mermaid
erDiagram
 USERS ||--o{ SESSIONS : owns
 USERS ||--o{ AUTH_TOKENS : owns
 USERS ||--o{ FAVORITES : saves
 USERS ||--o{ TRIPS : owns
 CATALOG ||--o{ CATALOG_VERSIONS : has
 CATALOG ||--o{ CATALOG : destination_or_category
 CATALOG ||--o{ FAVORITES : place
 CATALOG ||--o{ TRIPS : destination
 CATALOG ||--o{ TRIP_ITEMS : place
 CATALOG_VERSIONS ||--o{ VERSION_MEDIA : contains
 MEDIA ||--o{ VERSION_MEDIA : references
 TRIPS ||--|{ TRIP_DAYS : has
 TRIP_DAYS ||--o{ TRIP_ITEMS : contains
```
Catalog is a typed identity table (destination/category/place), stable UUID and globally unique slug per kind. For MVP one country IR is implicit; destinations are cities. Places have immutable destination and category relationships, validated by kind; category may be changed only by a reviewed design extension (not MVP). Draft and published pointers refer to separate immutable versions (except draft replacement can use a new version). A draft may be incomplete but structurally valid. Publishing validates and promotes the draft pointer atomically. Editing creates a new draft and never mutates public snapshot. Unpublish clears pointer but retains identity, draft, history and private references. No hard-delete catalog in MVP. List only published rows with valid published parent/category. Category and destination unpublish rejected while any published place depends on them. All versions may be pruned only if unreferenced after policy review; no physical prune needed for MVP.

## Data fields
- Catalog version JSONB content has `translations.fa/en` containing name, description, optional address, optional visitingNotes; place requires latitude/longitude (numeric), optional suggestedMinutes 1–1440; source records array {url,title,checkedAt,license,attribution}; destination optional coordinates; category no coordinates required. Required name/description in both locales at publication, source >=1, valid licensed media >=1 for destinations/places, category media optional. No HTML input; render plain text. Media alt per locale in version_media, order unique. Unknown fees/hours omitted; if verified include plain-language visitingNotes plus source/date. Content validation with explicit schema. Preserve provenance for each fact and asset.
- Users normalized email unique, password hash, display name, preferred locale, role, verified_at. Sessions store hash of random token, expiry/last_seen, CSRF secret. Auth tokens hashed, purpose verify/reset, expiry/consumed. No raw tokens stored.
- Favorites composite PK user/place, repeated saves idempotent. Return unavailable item with ID and localized generic label when unpublished, allow remove. 500 quota checked under owner lock; deletion and add safe under same lock.
- Trip dates ISO Gregorian `DATE`, no implicit timezone conversion. Trip days unique (trip,date), dense inclusive date set. Trip items use day FK, place FK, 0-based contiguous position, repeat place permitted. Revision is monotonically incremented; all edits including title/delete use same lock and expected revision. 50 trip quota under user lock. Destination immutable. New place must match destination and be published. Existing unavailable items retain generic label; may move or remove but not newly add. Use stable IDs to move, not array offsets. No foreign day/item IDs accepted.
- Media: object key, MIME, byte size, dimensions, checksum, source/creator/license/attribution, created time. Upload staged privately; version_media links approved assets. Public media endpoint checks published reference and returns bytes; admin-only preview endpoint. No user avatar uploads. Unattached asset delete allowed after checking no references; no API hard delete required in MVP (cleanup job with review). Validate image decode, strip metadata, transcode JPEG/WebP and bound pixels; no remote URL fetch.
- Rate-limit counters keyed by keyed hash of normalized email/IP and purpose; expiry cleanup. Deletion ledger must be outside restored DB snapshot; store minimal user UUID/deletion time, not email; encrypted, restricted, retain at least as long as all recoverable backups; fail closed if unavailable. No public traffic after restore until ledger replay applied. Use separate storage/backup and runbook.

## Indexes and search
Unique (kind,slug), published pointer and place parent indexes, (user_id,created_at,id) for trip list, favorites PK, sessions/token digest unique and expiry. For launch size, search names in active locale via normalized LIKE (escape %, _ and backslash; bound parameter), sort normalized localized name then UUID, stable pagination within unchanged dataset. Normalize Unicode NFC, Arabic yeh/kaf to Persian, case-fold Latin, trim/collapse whitespace; preserve original display. No requirement for transliteration or full text ranking. If measured need, add pg_trgm via ADR. No PostGIS until nearby/routing features approved.

## Transaction rules
All trip mutations lock owner trip row first, verify revision and ownership, use deferrable unique day position, then reindex to contiguous order before commit. Date changes compute set difference of ISO dates; if any removed day has items reject, else insert new/remove empty days; preserve overlap IDs. Roll back entire operation on failure. Lock catalog place before adding or saving to serialize with unpublish, lock dependencies in stable UUID order when publishing; parent locks also taken when checking children. Race test concurrent favorite add/quota, trip edit/unpublish, account deletion/session issuance. Lock user row before quota or account lifecycle mutations. Every query scoped by owner; nonowned ID returns 404. Use transactions for token consumption/reset, delete and publication. Server validation mandatory even if UI validates.
