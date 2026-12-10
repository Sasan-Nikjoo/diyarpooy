# Diyarpooy — Requirements validation plan

Revision 0.4 | Status: planned, no results | Owner: project owner/developer

## Method

1. Review PRD, SRS, FR/NFR, BR, stories and RTM for ambiguity, completeness, conflicts, feasibility, testability and necessity. Log each issue with requirement ID, evidence, severity, proposed fix and owner decision. Preserve IDs; revise linked artifacts in one change.
2. Validate real user needs with 3–5 volunteers, ideally at least two Persian-speaking domestic travelers and one English-speaking participant; include someone who has planned a trip. A convenience sample is directional, not representative. If no English participant can be recruited, record that limitation and leave international usability unvalidated.
3. Run content and technical spikes against synthetic or licensed data. Never use live personal data, production secrets or stress-test a third-party service. No purchases without explicit budget approval.
4. Review evidence, revise/defer requirements, record decision status and baseline only with owner approval. A PoC pass does not replace release acceptance tests.

## Validation work packages

| ID | Objective / method | Evidence and provisional success gate | Hours | Linked decisions |
|---|---|---|---:|---|
| VAL-01 | 3–5 moderated user interviews + low-fidelity prototype tasks | Anonymous observations, task completion, friction and changes; target at least 3 participants completing discover/save/plan without critical blockers (if fewer than 3, not passed). Record findings by locale; no statistical claims. | 3–4 | Q-01/02/03/09 |
| VAL-02 | Five real bilingual content records + publication review | 5/5 complete with source, fact check, coordinates, reviewed fa/en, alt text and image license/credit; no copied proprietary text; measure time per place. | 3–4 | Q-01/06 |
| VAL-03 | Disposable Next.js locale/map spike | fa/en paths, RTL/LTR, language switch retains entity/filters, marker and list fallback; attribution, policy and connectivity evidence. | 2–3 | Q-03/05 |
| VAL-04 | NestJS/PostgreSQL date/order spike | All critical test cases pass, atomic rollback, owner check, stale version rejection; no date shift. | 3–4 | Q-02/03/09 |
| VAL-05 | Iranian hosting and CI feasibility | Compare 2+ quotes, run authorized test deploy after budget approval, test network both inside/outside Iran, DB private access, restore/rollback and measured cost; any unknown is blocked, not passed. | 3–4 | Q-05/07/08/10 |
| VAL-06 | Auth/recovery and email spike | Local verification/recovery/expiry/replay/revoke/CSRF checks; real test email delivery separately after authorization; no secrets recorded. | 2–3 | Q-04/05/07 |
| VAL-07 | Quality, privacy and publication review/spike | Verify publication transaction, deletion/restore suppression and security review; local load/UX baseline on owned fixture, document remaining release checks. | 3–4 | Q-02/06/07/08 |
| VAL-08 | Brand/domain and final requirements review | Evidence or explicit deferral of registration; all Q decisions reviewed, traceability intact, owner signs baseline or records blockers. | 1–2 | Q-01–10 |

Total 20–28 hours, excluding external waiting, procurement and full implementation/release testing; 2–6 working weeks at 5–10 h/week, 3–4 weeks at 7.5h/week. Replan prior 250h roadmap; do not double-count earlier M0 allocation (12h). Actual workload may exceed these bounds.

## User session protocol (20–30 min per participant)

- Ask consent for notes; no recording by default, names/contact details not required. Use fictional trips and anonymized participant IDs. Do not ask for passport, sensitive history or precise home location.
- Ask about last trip planning, tools used, language preferences, missing information and how they organize places by day. Ask before showing prototype; avoid leading questions.
- Tasks: find a historical attraction in Isfahan; switch language and retain page; save a place (simulated auth); build a two-day trip and move a place to the second day; shorten trip with an occupied day and explain feedback.
- Record task outcome (unassisted/assisted/failed), time, error or confusion, severity (critical/major/minor), direct anonymized observation and suggested change. Ask which task they would actually use and why.
- Critical blocker: cannot complete core flow, loses data, cannot understand language/direction, or cannot tell what will be published/deleted. Revise prototype and retest affected tasks before sign-off. Do not invent participant results.

## Review issue template

`Issue ID / Requirement IDs / Observation or ambiguity / Evidence link / Severity / Proposed resolution / Scope-time-privacy impact / Owner decision / Retest / Status`.

## Exit gate

All Must PR/FR/NFR traceable; no contradictory or untestable Must; owner accepts scope and domain rules; VAL-01/02/03/04 evidence reviewed; VAL-05/06 provider/budget paths viable or explicit conditional deferral with deadline (no unconditional baseline while essential feasibility unknown); VAL-07 security/privacy risks reviewed; VAL-08 owner sign-off recorded. A conditional baseline can permit reversible design only, with named blockers and expiry; no public release until all mandatory gates and executable tests pass.
