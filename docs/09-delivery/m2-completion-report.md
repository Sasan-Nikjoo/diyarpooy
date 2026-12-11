# M2 completion report

Date: 2026-12-12 | Project: TDP-001 | App version: 0.2.0 (manual versioning)
Status: M2 complete locally. PR/CI/merge and the optional `v0.2.0` tag remain.

## Exit criteria

| Criterion | Evidence | Status |
|---|---|---|
| Auth foundation | Registration, verification, login/logout, recovery, opaque sessions, CSRF/origin and rate limits; 6 integration + 1 E2E | Complete |
| Admin bootstrap and role guard | Bootstrap CLI, admin role, guarded admin API/UI | Complete |
| Draft/publish contract | Atomic publish, If-Match revisions, parent rules, unpublish protection; admin integration tests | Complete |
| Private media | MinIO storage, sharp WebP transcode, validation caps, admin preview, published-only public gating | Complete |
| Admin UI | Bilingual lists/editor, source/media management, publish/unpublish, admin E2E | Complete |
| Five reviewed records | Five places + two destinations + one category reviewed, approved by Sasan and published with seven images | Complete |
| Version | `0.2.0` in root/workspace packages and README | Complete |

TDP-106, TDP-120–126 are marked Done in the backlog.

## Publication evidence

```text
category/heritage              published
destination/shiraz             published
destination/tehran             published
place/azadi-tower              published
place/golestan-palace          published
place/nasir-al-mulk-mosque     published
place/persepolis               published
place/vakil-bazaar             published

Publish complete: 8 published, 0 already published.
```

Public API:

```text
/destinations -> isfahan, tehran, shiraz
/places       -> 10 published places including the five new records
/places/persepolis -> coordinates 29.9344,52.8903; 2 sources; destination shiraz
/destinations/shiraz -> 3 published places
```

All seven attached media IDs returned `200 image/webp` from `/api/v1/media/:id`.

## Requirements represented

| Requirement | Evidence |
|---|---|
| FR-05 accounts and sessions | Auth API/web and integration tests |
| FR-10 admin content | Guarded admin API/UI and publication flow |
| FR-11 unpublish integrity | Parent/child protection and published-only reads |
| BR-01 published-only catalog | Drafts excluded from public API |
| BR-02 bilingual publication | fa/en required, sources and licence metadata, alt text |
| BR-09 unpublish integrity | Published children block parent unpublish |
| NFR-01 resource/upload controls | 5 MiB/20 MP caps, private bucket, sharp transcode |
| NFR-02 accessible basics | Labels, fieldsets, alerts, fa/en alt text |

## Local gate evidence

| Gate | Result |
|---|---|
| `pnpm install --frozen-lockfile` | PASS |
| `pnpm lint` | PASS |
| `pnpm typecheck` | PASS |
| `pnpm test:unit` | PASS — 10 tests |
| `pnpm test:integration` | PASS — 20 tests |
| `pnpm build` | PASS |
| `pnpm test:e2e` | PASS — 5 tests |

CI still runs these gates on the release PR; no CI result is claimed here yet.

## Commands run

```powershell
pnpm content:approve -- --reviewer "Sasan"
pnpm content:publish -- --dry-run
pnpm content:publish
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test:unit
pnpm test:integration
pnpm build
pnpm test:e2e
```

## Limitations

- Public pages currently show text/coordinates; gallery/card image rendering is
  M3 work even though the media is published.
- English Wikipedia and Britannica links could not be opened from the
  preparation environment; the owner accepted this and approved the content.
- The seven images are self-hosted media with Commons licence metadata; media
  rights remain the owner's responsibility.
- No deployment, public release or production content has been performed.
- Validation register and RTM remain NOT RUN / PLANNED for user validation.

## Next

1. Merge the release PR after CI passes.
2. Optionally tag `v0.2.0` and create a GitHub Release.
3. Start M3 public discovery, including published media rendering.
