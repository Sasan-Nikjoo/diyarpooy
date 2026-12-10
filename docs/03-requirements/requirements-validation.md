# Diyarpooy — Requirements validation and baseline gate

Revision: 0.3 | Status: draft for owner review | Target: v1.0 MVP | TDP-001

## Open decisions and acceptance gates

| ID | Decision / assumption | Proposed resolution | Validation / owner action |
|---|---|---|---|
| Q-01 | Initial catalog | Isfahan, Shiraz, Yazd; 30 attractions total, six categories | Owner approve after 5 bilingual sample places (VAL-02) |
| Q-02 | Trip limits and semantics | Single destination; 30 days, 20 items/day; retain overlap; same-place repeats allowed | Review BR-05–08; test VAL-04 |
| Q-03 | Locale / dates | fa default proposed; locale prefixes; Jalali display in fa, Gregorian in en; ISO date-only storage | Locale/calendar PoC VAL-03/04; owner approve |
| Q-04 | Auth and recovery | Email-based account, secure recovery; exact provider/token lifetime and verification approach TBD | Select provider and validate connectivity before final design |
| Q-05 | Map and hosting | Provider adapter, Iranian cloud, budget not yet known | VAL-03/05; confirm costs and connectivity inside/outside Iran |
| Q-06 | Content publication | Both languages required, atomic replacement of published record, children unpublished before parent | Owner review workflow; VAL-02 |
| Q-07 | Privacy/deletion | Verified deletion flow; actual SLA, backup expiry, legal/privacy notice TBD | Approve retention and deletion policy before production |
| Q-08 | Performance/security | SRS candidate targets; rate/request size limits, session expiration TBD | Load and security design validation; no claim of measured success |
| Q-09 | Optional scope | Drag/drop only if capacity; sample plans/sharing/collections deferred | Owner approve or defer; no v1.0 dependency |
| Q-10 | Brand and infrastructure | Name approved; domain, visual identity and legal clearance pending | Record evidence or defer before registration |

## Review checklist
- [ ] Owner accepts MVP and out-of-scope list; reviews all Q-items.
- [ ] VAL-01 prospective user observations documented and assumptions revised.
- [ ] VAL-02 content samples/credits reviewed.
- [ ] VAL-03 locale/map spike and VAL-04 date/order spike verified.
- [ ] VAL-05 infrastructure feasibility evidence or documented blocker/replan; no purchase without budget approval.
- [ ] Every Must PR/FR/NFR traceable; business rules unambiguous; numerical targets agreed or explicitly marked provisional with owner acceptance.
- [ ] Review PRD/SRS, privacy/security and scope/capacity; approve or reject each open decision.
- [ ] Record baseline version, approver, date, evidence and changes in decision register.

## Approval record
Status: NOT APPROVED. Approver: project owner (pending). Approval date: pending. No user interviews, technical spikes, deployed service tests or executable QA tests have been performed by this package.

## Change control
Propose a change with affected IDs, rationale, acceptance/tests, cost, time, privacy and migration impact. Owner approves or defers. Update PRD/SRS, RTM, backlog and changelog in the same PR; never overwrite history. Architecture ADRs resolve technical choices; they may not silently change approved requirements.

## Next working cycle (5–10 hours)
Review Q-01–10 (1h); prepare prototype tasks and seek 3–5 users (1h preparation, sessions scheduled separately); collect 3 initial bilingual sample places (2h); locale/map spike (2h); date/order spike (1.5h); review evidence (0.5h). Total ~8h excluding participant sessions and full cloud test. If only 5h, defer remaining spike work and do not mark validation complete. Continue to five places for VAL-02; provider budget validation remains separate.

## v0.4 review supplement (2026-12-08)

See the [validation workbench](../05-validation/README.md), [decision review](../05-validation/decision-review.md), [validation plan](../05-validation/validation-plan.md) and [technical PoC plan](../05-validation/technical-poc-plan.md). The detailed v0.4 work packages supersede the earlier 8-hour next-cycle suggestion. Q-01–10 remain open; the additional quota, session, privacy and quality targets are candidate changes, not canonical rules. No result or sign-off has been recorded. Conditional design progress requires a documented owner decision and explicit blockers/deadlines; production gates cannot be skipped.
