# Diyarpooy — Content and localization policy

Revision: 0.3 | Status: draft

## Localization

Use the canonical localized brand names Diyarpooy (en) and دیارپوی (fa). Keep the Latin technical slug `diyarpooy` unchanged. Follow the [brand guidelines](../02-product/brand-guidelines.md) for voice, terminology and visual direction.

- `fa` Persian / RTL and `en` English / LTR across public, auth, user and admin flows. Proposed locale-prefixed URLs (`/fa/...`, `/en/...`). UI strings and curated content translations managed separately.
- Stable entity ID and shared slug; store localized titles, descriptions, alt text and metadata; geography and source metadata shared where appropriate. Final schema decided later.
- Publish only when required fields in both locales are reviewed. Missing draft translations do not leak to public pages. No unlabelled machine translation.
- Use direction-aware CSS logical properties; preserve LTR for coordinates, URLs and similar tokens. Normalize Persian/Arabic yeh and kaf for search without corrupting display text.
- Display localized numbers, dates and calendar as specified in SRS; preserve date-only ISO values for travel days. Test date conversion, mixed-direction text and locale switching.

## Content workflow

1. Collect factual data and source URL; record retrieval date and applicable license.
2. Validate coordinates and facts; use original descriptions or comply with source license. Avoid copying proprietary articles.
3. Prepare and review both translations, alt text, image author/source/license and modifications.
4. Approve and publish; review changing visitor information separately, with last-checked date. Hide unverified hours/prices instead of inventing them.
5. Correct or unpublish inaccurate content; retain minimal audit history and support credit/correction requests.

## Source policy and references

- Wikidata structured data: CC0; verify individual data and source quality. https://www.wikidata.org/wiki/Wikidata:Licensing
- Wikimedia Commons: verify the specific file license and attribution/reuse conditions. https://commons.wikimedia.org/wiki/Commons:Licensing
- OpenStreetMap: ODbL attribution and derived database obligations; evaluate before importing. https://www.openstreetmap.org/copyright
- Public OSM map tiles and geocoding are not unlimited hosting services; review usage policies and select a suitable provider. https://operations.osmfoundation.org/policies/tiles/ and https://operations.osmfoundation.org/policies/nominatim/
- Next.js App Router locale routing reference: https://nextjs.org/docs/app/guides/internationalization

Source policies are reference links, not a completed license audit. Retain source records for imported data and media; provider connectivity and terms remain to be verified. No live travel safety/visa information in MVP.

See BR-01/02/14/15 and UC-10/11 in the [business rules](business-rules.md) and [use cases](use-case-specifications.md); publication and language acceptance are traced to FR-04/10/11. Proposed parent/child publication rules and published-record edits require owner review.
