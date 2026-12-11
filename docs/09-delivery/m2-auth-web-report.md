# M2 auth web report

Date: 2026-12-11 | Project: TDP-001 | App version: 0.1.0 (manual versioning)
Status: local auth web flow complete; admin content/media and full M2 remain
pending. Remote CI for this branch not run yet.

## Scope completed

- fa/en login, register, verify-email, forgot-password and reset-password pages.
- Browser auth client with CSRF token handling, credentials, generic error
  mapping and token refresh after login/logout/reset.
- Auth-aware header: guest sign-in/create-account links; authenticated display
  name and logout.
- Server-side `/me` lookup with forwarded session cookies.
- Draft localized privacy page linked from registration and footer.
- Playwright auth E2E through Mailpit: register → verify → login → logout.

## Requirements represented

| Requirement | Evidence | Status |
|---|---|---|
| FR-05 account UI | E2E registration, verification, login and logout | Implemented for auth flow |
| FR-12 recoverable localized UI | Errors/status messages in fa/en forms | Partial |
| FR-14 basic profile settings | Not implemented; display name is registration-only | Pending |
| NFR-02 accessibility target | Labels, focusable controls, aria-live statuses | Not audited |
| NFR-03 responsive layout | Tailwind responsive auth cards | Not audited |

## Changed files (high level)

- `apps/web/src/app/[locale]/login`, `register`, `verify-email`,
  `forgot-password`, `reset-password`, `privacy`.
- `apps/web/src/components/auth/` forms and `logout-button`, `auth-status`.
- `apps/web/src/lib/auth-client.ts`, `auth-server.ts`.
- `apps/web/messages/{fa,en}.json` auth/privacy strings.
- `tests/e2e/auth.spec.ts`, `tests/e2e/mailpit.ts`.
- Header/footer auth and privacy links.

## Commands actually run

```powershell
pnpm typecheck
pnpm lint
pnpm build
pnpm test:e2e
```

Local Mailpit:

```text
SMTP 127.0.0.1:3525
HTTP 127.0.0.1:8025
```

## Test evidence

| Check | Result | Evidence |
|---|---|---|
| Typecheck | PASS | API and web |
| Lint | PASS | Repository lint |
| Production build | PASS | Next build includes auth routes |
| E2E | PASS | 4 tests: 1 auth flow + 3 public catalog flows |
| Unit tests | PASS | 6 tests from the API branch |
| Integration tests | PASS | 16 tests from the API branch |

Auth E2E used a unique synthetic email, Mailpit delivery, fragment token
verification, login and logout. No real personal data was used.

## Limitations / open risks

- Admin content publication, media upload and admin UI are not implemented.
- `PATCH /me`, account deletion, email change and settings page are not
  implemented.
- Auth E2E is English-only; Persian auth E2E is not yet added.
- Privacy text is an early draft and has not received legal review.
- No accessibility audit, rate-limit cleanup job, backup/restore or security
  audit.
- No trusted-proxy audit; local rate-limit IPs differ from production.
- The full M2 acceptance gate and RTM remain Planned/NOT RUN.

## Next tasks

1. Review and merge the auth web PR.
2. Build admin draft/publish, media and admin UI.
3. Add Persian auth E2E and accessibility checks.
4. Complete M2 evidence and manually bump the app version to 0.2.0 when the
   milestone is complete.
