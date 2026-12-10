# Diyarpooy — coding agent instructions
Project TDP-001 | Handoff 1.0 | Target product v1.0 MVP | 2026-12-08

## Read before editing
1. README.md, docs/06-architecture/implementation-baseline.md and docs/08-delivery/execution-guide.md.
2. Existing PRD, SRS, functional/nonfunctional requirements, business rules, acceptance stories and RTM in docs/03-requirements.
3. System architecture, data model, API contract, security, UI/UX and release guides in docs/06–08 (see README links).

The implementation baseline resolves proposed defaults for local development; it is not evidence that the owner approved every historical Q decision. If older drafts conflict, the baseline and detailed handoff design take precedence for implementation. Confirmed product scope always wins. Flag contradictions in an ADR; do not silently broaden scope. Keep original IDs. Implement Must requirements only; FR-15 and PR-12 are deferred. No payment, ads, bookings, public UGC, AI, routing, native app or multi-city trips.

## Operating rules
- Work in a new repo or existing repo provided by owner; inspect files and git status before modification. Never overwrite unrelated changes or run destructive git/DB commands. No paid resources, account creation, public deployment or pushes without authorization. Local development can proceed using fixture maps, local mail and private local object storage.
- First produce a dependency-ordered backlog of epics/issues mapping FR/BR/NFR and tests; create tracker issues only if authorized; otherwise keep backlog in repository. One active task, small reversible commits. Use GitHub Flow; do not claim remote actions if not performed.
- Implement the thinnest vertical slice first. Follow modular architecture and contract. Add unit/integration/E2E tests with real PostgreSQL integration; do not mock away integrity or security checks. Validate POC-01 and other spikes as part of implementation, log actual results. Do not copy spike code blindly.
- Do not change scope/stack/API contracts/schema invariants without documented ADR and owner review for material changes. Minor internal choices are agent-owned. Pin supported compatible dependency versions, generate lockfile, check security advisories. Do not use canary packages. Do not hardcode secrets or log tokens/private trips. Never use production personal data for tests.
- Build real bilingual public pages, accessible planner and admin; no fake ratings, invented travel facts, unlicensed media or claims of actual user validation. Demo fixtures clearly labeled and excluded from production seed. Content curation and translation are implementation tasks; mark unverified records draft.
- At each milestone report changed files, requirement IDs, commands actually run, test evidence, failures, open risks and next tasks. A test not run is NOT RUN, never pass. Stop and seek owner input only when spending, external credentials, rights, privacy/legal review, or material scope changes require it; continue unblocked local work.
- Definition of Done: criteria met, lint/typecheck/test/build pass, docs and traceability updated, no high/critical unresolved security findings, rollback plan for migrations, no secrets. See release guide for public release gate.
