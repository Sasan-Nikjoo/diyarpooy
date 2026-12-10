# Diyarpooy — Discovery and feasibility

Revision: 0.3 | Status: desk research / validation pending

## Reference products (design references, not feature parity claims)

- [Tripadvisor](https://www.tripadvisor.com/): public discovery and attraction browsing.
- [Lonely Planet](https://www.lonelyplanet.com/): editorial destination presentation.
- [Wanderlog](https://wanderlog.com/): daily itinerary organization and map interaction.
- [Atlas Obscura](https://www.atlasobscura.com/): thematic discovery.

Do not copy proprietary text, media or UI. Product usage tests and user interviews have not been performed.

## Validation work

The brand name is owner-approved; legal and domain checks remain pending (see [product identity](../02-product/product-identity.md)).

| ID | Question / experiment | Pass condition |
|---|---|---|
| VAL-01 | Ask 3–5 prospective users how they discover and organize trips; observe a simple prototype | Record problems, alternatives and whether the proposed workflow helps; revise if evidence contradicts hypothesis |
| VAL-02 | Prepare 5 sample attractions in both languages | Each has reviewed facts, coordinates, source record, two descriptions and lawful image credit |
| VAL-03 | Build disposable locale/map spike | Both fa/en render with correct direction; markers work on selected provider, graceful fallback without tiles |
| VAL-04 | Exercise trip date and ordering logic in a small test | Cross-day move and date-range reduction preserve all data or reject safely |
| VAL-05 | Test candidate Iranian cloud deployment | DNS/HTTPS, app-to-DB connection, CI/registry access and site access from inside and outside Iran tested; backup/restore and cost documented |

## Technical approach (not an approved design)

Modular NestJS API, Next.js App Router, PostgreSQL, optional object storage, map provider adapter. Local Docker Compose; CI validates builds and tests. Evaluate pnpm monorepo, Prisma, Leaflet and next-intl during system design. No microservices, Redis, PostGIS or queues unless demonstrated need. Latitude/longitude suffice for basic markers.

## Source and infrastructure constraints

See [content policy](../03-requirements/content-localization.md). Map tiles are a separate service from open geodata. Compare Liara, ArvanCloud and Chabokan against a small VPS, including runtime memory, backups, traffic, storage, map/email charges, region, CI connectivity and access by international users. No provider, price or availability is confirmed by this package; do not purchase before VAL-05 and budget approval.

## v0.4 validation expansion

VAL-01–05 are retained; VAL-06 (authentication/email), VAL-07 (quality/privacy/publication), and VAL-08 (identity/owner approval) have been added to the [validation plan](../05-validation/validation-plan.md). All remain not run. Provider candidates and indicative pricing are in the [provider worksheet](../05-validation/provider-evaluation.md).
