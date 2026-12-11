# M2 admin web report

Date: 2026-12-11 | Project: TDP-001 | App version: 0.1.0 (manual versioning)
Status: local admin UI complete and exercised by Playwright. Reviewed bilingual
content (TDP-126) remains pending; remote CI for this branch has not run yet.

## Scope completed

- Admin area under `/{locale}/admin` with an overview and a bilingual navigation
  shell; access is limited to an authenticated `admin` role.
- Catalog lists for destinations, places and categories with search, status
  filter, revision display and pagination over the real admin API.
- Draft creation form with slug, bilingual name/description and parent selectors
  for places.
- Bilingual editor for name, description, address, visiting notes, coordinates,
  suggested minutes, sources and media selection with fa/en alt text.
- Save draft, publish and unpublish actions using the API revision contract
  (`If-Match`) with explicit stale-revision and publication-error messages.
- Private media library: upload with JPEG/PNG/WebP validation, creator, license,
  attribution and source URL; authenticated previews.
- Admin-only header entry and public preview link for published destinations and
  places.
- Translation keys for every new admin string in both `fa` and `en`.

## Requirements represented

| Requirement | Evidence | Status |
|---|---|---|
| FR-10 admin content writes | Create/update/publish/unpublish UI over the guarded admin API | Local UI complete |
| FR-11 unpublish integrity | Unpublish action surfaces parent/child conflicts from the API | Local UI complete |
| BR-02 bilingual publication | Both locales are required fields in create and editor forms | Enforced in UI and API |
| BR-15 locale behavior | Admin pages render fa (RTL) and en (LTR) with translated labels | Local UI complete |
| NFR-02 accessible basics | Labels, fieldsets/legends, alerts with `role="alert"`, text status badges | Partial; no formal audit |

## Changed files (high level)

- `apps/web/src/app/[locale]/admin/` — layout, overview, list, create, editor and
  media pages.
- `apps/web/src/components/admin/` — create form, editor and media manager.
- `apps/web/src/lib/admin-types.ts`, `admin-server.ts`, `admin-client.ts`.
- `apps/web/src/components/auth-status.tsx` — admin entry for admin users.
- `apps/web/src/lib/auth-client.ts` — exported CSRF helper for admin requests.
- `apps/web/messages/fa.json`, `apps/web/messages/en.json` — admin namespace.
- `tests/e2e/admin.spec.ts`, `tests/e2e/global-setup.ts`, `playwright.config.ts`.

## Commands actually run

```powershell
pnpm typecheck
pnpm lint
pnpm build
pnpm test:e2e
```

Local services during the run: PostgreSQL 16, MinIO (`diyarpooy-media` bucket)
and Mailpit.

## Test evidence

| Check | Result | Evidence |
|---|---|---|
| Typecheck | PASS | API and web |
| Lint | PASS | Repository lint, zero warnings |
| Production build | PASS | Nest build + Next production build (24 routes) |
| E2E | PASS | 5 tests: 1 admin, 1 auth, 3 public |
| Admin E2E flow | PASS | Login → overview → places list → create draft → editor save |

The admin E2E covers the primary path only. Media upload, publish/unpublish and
parent-conflict behavior remain covered by API integration tests, not browser
tests.

## Limitations / open risks

- No browser-level coverage for media upload, publish/unpublish, unpublish
  conflicts or stale revisions; these are API integration tests only.
- No formal accessibility audit (keyboard traps, focus order after async
  updates, screen-reader pass) or responsive-width matrix yet.
- Media picker lists a single 50-item page with authenticated previews; there is
  no search, deletion, orphan review or responsive variant selection.
- Slug is immutable after creation; renaming or translating slugs is not offered.
- Coordinates are entered manually; there is no map picker in MVP.
- Reviewed bilingual content with sourced facts and licensed media (TDP-126) is
  still pending, so the UI currently manages fixture data.
- Full M2 acceptance gate, RTM and the validation register remain Planned /
  NOT RUN.

## Next tasks

1. Review and merge the admin UI PR.
2. Add browser coverage for media upload, publish/unpublish and stale revisions.
3. Import and review five bilingual records through the real flow (TDP-126).
4. Run accessibility and responsive checks, then complete M2 evidence and
   manually bump the app version to 0.2.0.
