# ADR-000 — Working baseline for local implementation

- Status: Accepted for local implementation; owner review of Q-01–10 pending
- Date: 2026-12-10
- Project: TDP-001
- Supersedes: none
- Related: implementation-baseline.md, requirements-validation.md, decisions-risks.md

## Context

The handoff contains a detailed implementation baseline, but most requirements
documents retain their historical v0.3 "draft for owner review" status. The
baseline itself resolves proposed defaults (Q-01–10) for local development but
is not evidence that the owner approved every historical decision.

Without an explicit working-baseline decision, an implementer could either
block all work waiting for approval or silently treat proposed defaults as
approved scope. Both outcomes are wrong for this project.

## Decision

For local implementation only, treat
`docs/06-architecture/implementation-baseline.md` as the working baseline:

- Confirmed product scope always wins.
- The baseline resolves proposed defaults for local development.
- Must requirements FR-01–14 and NFR-01–10 are in scope.
- FR-15 and PR-12 remain deferred; no optional work starts without owner approval.
- Candidate limits (for example 50 trips, 500 favorites, session lifetimes and
  rate limits) are implemented as parameterized working defaults, not as
  evidence of owner approval.
- Material changes to scope, stack, API contracts, schema invariants, spending,
  providers, privacy/legal obligations or public release still require an ADR
  and owner review.

## Consequences

- M0/M1 local work can proceed without waiting for external validation or paid
  providers.
- Validation register entries remain NOT RUN until actual evidence exists.
- Any conflict between this baseline and an older draft is recorded here or in a
  later ADR; older documents are not silently rewritten.
- Public release remains blocked until the release gates in
  `docs/08-delivery/quality-release.md` and owner authorization are satisfied.

## Alternatives considered

1. Wait for full owner approval of Q-01–10 before any implementation. Rejected:
   it blocks reversible local work and provides no new evidence.
2. Treat the baseline as fully approved scope. Rejected: it would overstate
   owner approval and could silently broaden scope.
3. Implement only confirmed owner decisions and stop at every open question.
   Rejected: it prevents a coherent vertical slice and does not resolve the
   questions any faster.

## Follow-up

- Record owner decisions for Q-01–10 when available.
- Revisit this ADR if the owner rejects a working default.
- Keep the backlog, RTM and validation register consistent with actual status.
