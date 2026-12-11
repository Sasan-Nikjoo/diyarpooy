# M2 admin API report

Date: 2026-12-11 | Project: TDP-001 | App version: 0.1.0 (manual versioning)
Status: admin catalog/media API foundation complete; admin UI and reviewed
content remain pending. Remote CI for this branch not run yet.

## Scope completed

- media/version_media Prisma models and reviewed SQL migration/checks.
- S3-compatible private media storage adapter with MinIO local support.
- Image validation, metadata stripping, WebP transcode, 5 MiB/20 MP caps.
- Admin catalog list/detail/create/update/publish/unpublish APIs.
- Published-only public media gating and authenticated admin media preview.
- Draft/published snapshot model with If-Match revision checks and atomic
  promotion.
- Publication validation for bilingual content, sources, media, coordinates and
  published parents.
- Parent/child unpublish protection.
- Admin/media Swagger documentation and integration tests.

## Requirements represented

| Requirement | Evidence | Status |
|---|---|---|
| FR-10 admin content writes | Admin guard, drafts, create/update/publish APIs | API implemented; UI pending |
| FR-11 unpublish integrity | Public-only published queries, parent-child rejection, retained references | API tested |
| BR-01 published-only catalog | Draft remains public-invisible until publish | Tested |
| BR-02 bilingual publication | Both translations, sources, media and coordinates validated on publish | Tested |
| BR-09 unpublish integrity | Destination with published children rejected | Tested |
| NFR-01 upload/resource controls | 5 MiB, 20 MP, private bucket, sharp decode/transcode | Partial; no security audit |

## Changed files (high level)

- `apps/api/prisma/schema.prisma`, `20261211141832_m2_media` and
  `20261211142000_m2_media_checks`.
- `apps/api/src/admin/` (types, service, controller, module).
- `apps/api/src/media/` (storage, service, public/admin controllers, module).
- `apps/api/test/admin.integration.spec.ts`, `test/setup-s3.ts`.
- Env/test/CI S3 configuration.
- Swagger tags for admin/media.

## Commands actually run

```powershell
pnpm install
pnpm db:generate
pnpm --filter @diyarpooy/api exec prisma migrate dev --create-only --name m2_media
pnpm --filter @diyarpooy/api exec prisma migrate deploy
pnpm test:integration
pnpm typecheck
pnpm lint
pnpm build
```

Local services: PostgreSQL, MinIO (`diyarpooy-media` bucket), Mailpit.

## Test evidence

| Check | Result | Evidence |
|---|---|---|
| Integration tests | PASS | 20 tests: 10 catalog + 6 auth + 4 admin |
| Typecheck | PASS | API and web |
| Lint | PASS | Repository lint |
| Production build | PASS | Nest + Next build |
| Media upload | PASS | Sharp-generated PNG → WebP in private MinIO |
| Public media gating | PASS | 404 before publish, 200 after published reference |
| Stale revision | PASS | PATCH with wrong If-Match returns 409 |
| Parent unpublish | PASS | Destination with published children returns 409 |

No admin UI, media E2E, accessibility audit, load test, security audit,
backup/restore or reviewed production content has been run.

## Limitations / open risks

- No admin UI yet; API-only.
- One WebP derivative per upload; no responsive variants/thumbnail sizes yet.
- No media deletion/cleanup job or orphan review workflow.
- No cross-module row-lock ordering audit for concurrent publish/unpublish;
  parent/child race tests remain for hardening.
- No scheduled rate-limit/session cleanup.
- S3 bucket/image tags are local-development configuration; provider selection
  and retention policy remain owner-gated.
- Admin content currently uses fixture catalog; reviewed production content and
  source/license audit are pending.
- Full M2 acceptance gate and RTM remain Planned/NOT RUN.

## Next tasks

1. Review and merge the admin API PR.
2. Build the admin UI: catalog table, bilingual editor, media picker,
   publish/unpublish and preview.
3. Add admin/media E2E and accessibility checks.
4. Prepare reviewed bilingual content and complete M2 evidence; then manually
   bump the app version to 0.2.0.
