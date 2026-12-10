# Diyarpooy — Software requirements specification (SRS)

Revision: 0.3 | Status: expanded requirements draft; not design approval

## System boundary

Product identifier: Diyarpooy (TDP-001). Proposed technical slug: `diyarpooy`. Hostnames in examples are placeholders until domain registration and deployment are verified.

Public catalog, account/favorites/trips, administrator content management. External map/tiles provider, optional transactional email provider, image storage and imported data sources. No payments, booking or public publishing by ordinary users.

## Functional requirements and verification

The canonical FR-01–15 specification is [functional requirements](functional-requirements.md). FR-01–12 identifiers retained, FR-13–14 detail existing Must scope, FR-15 is conditional Should. See [use case specifications](use-case-specifications.md) and [user stories and acceptance criteria](user-stories-acceptance.md).

## Business rules

See [business rules BR-01–15](business-rules.md) for precise domain invariants and proposed limits. The project owner must review unresolved decisions before baseline. 

## Non-functional requirements

See [NFR-01–10](non-functional-requirements.md) for quality targets, measurement procedures and planned test IDs. Candidate values retain prior targets; NFR-10 formalizes graceful degradation. No measurements or conformance claims yet.

## Traceability and approval

See [requirements traceability matrix](requirements-traceability-matrix.md) and [validation gate](requirements-validation.md). Requirements are draft, not design approval. API contract, ERD, authentication and deployment choices follow architecture review. All product decisions remain as confirmed in v0.2; proposals remain proposals until accepted.
