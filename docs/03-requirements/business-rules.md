# Diyarpooy — Business rules

Revision: 0.3 | Status: draft for owner review | Target: v1.0 MVP | TDP-001

| ID | Rule | Constraint | FR links | Status |
|---|---|---|---|---|
| BR-01 | Published-only catalog | Only published records and assets explicitly approved for public access appear in listings, details, search, map and sitemap. Direct URL access does not bypass this rule. | FR-01, FR-10, FR-11 | Confirmed curated model; enforcement detail proposed |
| BR-02 | Bilingual publication | Required localized name, description, alt text where applicable and metadata must be present in fa/en; source and license metadata reviewed. Unknown hours/prices omitted or marked unverified. | FR-01, FR-04, FR-10 | Proposed |
| BR-03 | Ownership | Every private read/write checks authenticated owner; curator role grants content permissions, not blanket access to personal trips/favorites. | FR-05, FR-06, FR-07, FR-08, FR-09, FR-12, FR-13, FR-14 | Proposed security invariant |
| BR-04 | Favorite uniqueness | At most one favorite per user/place; repeated save is idempotent. Only published places may be newly saved. | FR-06 | Retained |
| BR-05 | Trip scope | One destination per trip; new itinerary places must belong to that destination and be published. Destination cannot change after creation in MVP. | FR-07, FR-08, FR-13 | Proposed |
| BR-06 | Date interval | Start and end are valid date-only ISO values; inclusive day count 1–30 (candidate). Persian/Gregorian display must not alter stored calendar day. | FR-07, FR-09 | Retained; limits proposed |
| BR-07 | Day capacity/order | Max 20 items/day (candidate); unique deterministic position within each day; moves use atomic update. Reject stale revisions and foreign IDs. Repeated visits to same place are allowed (proposed). | FR-08, FR-09 | Proposed |
| BR-08 | Date changes | Retain items on overlapping dates; never silently remove occupied days; require move/removal first. Empty day changes atomic. | FR-09, FR-13 | Retained; overlap semantics proposed |
| BR-09 | Unpublish integrity | Never silently hard-delete referenced content. Existing trip items retain minimal unavailable notice; no new saves/adds; unpublish children before parent. | FR-06, FR-08, FR-10, FR-11 | Proposed |
| BR-10 | Account lifecycle | Unique normalized email; recovery tokens expire and are single-use; logout and recovery revoke applicable sessions. Identity verification required for deletion. | FR-05, FR-12, FR-14 | Proposed |
| BR-11 | Deletion | Trip delete requires confirmation and cascades days/items, not favorites. Account deletion removes private active data and revokes sessions; backup expiry and processing SLA must be approved. | FR-12, FR-13 | Proposed |
| BR-12 | Privacy | No payment, passport or location history collected. No credentials, recovery tokens or itinerary contents in logs. | FR-03, FR-05, FR-12 | Retained |
| BR-13 | Search limits | Page size defaults to 12, max 50 (candidate); stable tie-break by unique ID; normalize fa/Arabic yeh and kaf for matching only. | FR-02 | Proposed |
| BR-14 | Map validity | Latitude -90..90, longitude -180..180; unknown coordinates never fabricated; accessible textual fallback on failure. | FR-03, FR-10 | Proposed |
| BR-15 | Locale fallback | Only fa/en supported; preserve logical page/filters on switch; locale choice persists where appropriate. Unsupported locales handled consistently, no unreviewed content fallback. | FR-04, FR-14 | Proposed |

All rules are reviewable; no new commercial or community scope. Operational limits must be validated before baseline. Authorization and integrity failures block release.
