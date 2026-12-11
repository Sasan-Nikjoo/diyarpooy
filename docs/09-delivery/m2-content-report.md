# M2 content preparation report

Date: 2026-12-11 | Project: TDP-001 | App version: 0.1.0 (manual versioning)
Status: content pack and review workflow ready; eight drafts imported locally.
Publication is intentionally blocked until the owner reviews sources/translations
and supplies licensed media.

## Scope completed

- Content pack with five bilingual places (`persepolis`,
  `nasir-al-mulk-mosque`, `vakil-bazaar`, `golestan-palace`, `azadi-tower`).
- Supporting records: destinations `shiraz` and `tehran`, category `heritage`.
- Each record has fa/en name and description, coordinates where relevant,
  addresses for places and two sources.
- Idempotent import script that creates or refreshes drafts and never changes a
  published version. Existing draft media is preserved.
- Publication command that enforces review approval, ISO source dates,
  coordinates, parents and attached media.
- Approval command that records reviewer/date and refuses anonymous approval.
- Readiness report (`content:status`) for drafts, publication, media and source
  verification.
- Unit tests for content shape, uniqueness, source rules and fixture isolation.
- Review checklist and media-rights instructions.
- Commons media candidates for all seven records: recommended file, creator,
  licence, licence URL, 1920px download link, source page and copy-paste alt text.
  Candidates were visually checked in a contact sheet but not downloaded or
  uploaded; the owner uploads manually.

## Records imported as drafts

| Kind | Slug | Media | Publication |
|---|---|---|---|
| category | `heritage` | not required | draft only |
| destination | `shiraz` | missing | blocked |
| destination | `tehran` | missing | blocked |
| place | `persepolis` | missing | blocked |
| place | `nasir-al-mulk-mosque` | missing | blocked |
| place | `vakil-bazaar` | missing | blocked |
| place | `golestan-palace` | missing | blocked |
| place | `azadi-tower` | missing | blocked |

## Requirements represented

| Requirement | Evidence | Status |
|---|---|---|
| TDP-106 five sourced bilingual records | Five places with two sources each in `content/m2/catalog.json` | Prepared; owner verification pending |
| TDP-126 reviewed content through the real flow | Imported drafts + review/approve/publish commands + admin UI | In review; publication blocked on media |
| BR-02 bilingual content | fa/en required and validated by schema and tests | Enforced |
| VAL-02 content verification | Source list, checklist and approval provenance | NOT RUN (no source opened yet) |
| NFR-02 alt text | Media checklist requires fa/en alt text | Workflow only; no media yet |
| BR-01 published-only visibility | Imports only write draft versions | Verified by design and local status output |

## Changed files (high level)

- `apps/api/prisma/content.ts` — import/status/approve/publish CLI.
- `apps/api/src/content/` — content schema and unit tests.
- `content/m2/catalog.json`, `README.md`, `review-checklist.md`.
- `content/m2/media/README.md`, `candidates.md`, `candidates.json`.
- `docs/08-delivery/local-admin-access.md` — bootstrap, password and session runbook.
- `README.md`, `.env.example` — admin access and content workflow documentation.

## Commands actually run

```powershell
pnpm content:status
pnpm content:import -- --dry-run
pnpm content:import
pnpm content:import            # idempotency check: 8 unchanged
pnpm content:status
pnpm content:publish           # correctly refused: review not approved
pnpm content:approve -- --reviewer "Test Reviewer"   # disposable gate test, reverted
pnpm content:publish -- --dry-run                     # correctly refused: media missing
pnpm content:import                                    # restored pending review state
pnpm test:unit                 # 10 tests
pnpm test:integration          # 20 tests
pnpm test:e2e                  # 5 tests
pnpm lint
pnpm typecheck
pnpm build
```

`content:publish` refusal output:

```text
Content is not approved. Review the records, then run "pnpm content:approve -- --reviewer <name>".
```

After the disposable approval, the dry-run reached the media gate:

```text
category/heritage              would publish
destination/shiraz needs licensed media. Upload it in the admin UI and attach it to the draft.
```

The test approval was reverted; the committed pack remains `draft` with
`owner-review-pending` sources.

## Test evidence

| Check | Result | Evidence |
|---|---|---|
| Content schema and rules | PASS | 4 unit tests; 10 unit tests total |
| Media candidate coverage | PASS | 7 records have creator, licence, 1920px link, attribution and alt text |
| Lint / typecheck / build | PASS | Repository lint, API+web typecheck, Nest+Next build |
| Integration suite | PASS | 20 tests against PostgreSQL (10 catalog + 6 auth + 4 admin) |
| E2E | PASS | 5 tests (1 admin + 1 auth + 3 public) |
| Import dry-run | PASS | 8 records reported as would-change |
| Import | PASS | 8 created; second run 8 unchanged |
| Draft-only import | PASS | all records report `draft only`; no published version changed |
| Publish gate | PASS | refused while review status is `draft` |
| Approval + sync | PASS | disposable approval set dates and updated 8 drafts; reverted |
| Media gate | PASS | approved dry-run stopped at `destination/shiraz` missing media |

## Limitations / open risks

- No source page was opened by a human during preparation. Facts come from general
  reference knowledge and must be checked before approval.
- No media exists in the repository. Commons candidates were identified and
  visually checked, but not downloaded, licence-reviewed by a human, or uploaded.
- English Wikipedia hosts were unreachable from the browser at times; the Commons
  API worked through the paired Chrome session.
- Transliteration and Persian wording need a native review for tone and
  consistency.
- `content:approve` trusts the reviewer; it cannot verify that a human opened the
  links.
- The publisher is a local CLI; there is no scheduled content pipeline.
- Full M2 acceptance, RTM and validation register remain Planned / NOT RUN.

## Next tasks

1. Owner opens every source in `content/m2/review-checklist.md`, fixes wording
   and coordinates if needed.
2. Upload and attach licensed images for seven destination/place records.
3. Run `pnpm content:approve -- --reviewer "<name>"`, then
   `pnpm content:publish`.
4. Verify both locales and public media, then complete M2 evidence and bump the
   app version to 0.2.0.
