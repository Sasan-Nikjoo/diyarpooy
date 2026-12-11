# M2 auth foundation report

Date: 2026-12-11 | Project: TDP-001 | App version: 0.1.0 (manual versioning)
Status: local auth API foundation complete; auth web UI and admin content are not
implemented yet. Remote CI for this branch not run yet.

## Scope completed

- TDP-120 (API side): registration, email verification, login, logout and
  password recovery.
- TDP-121: opaque DB-backed sessions, session-bound CSRF, anonymous signed CSRF
  tokens, strict Origin checks and DB-backed rate limits.
- TDP-122 (foundation): admin bootstrap CLI and admin role guard.
- Prisma users/sessions/auth_tokens/rate_limits models and reviewed migration.
- Nodemailer SMTP delivery through local Mailpit.
- Argon2id password hashing.
- Runtime Swagger UI/JSON generated from implemented controllers at
  `/api/v1/docs` and `/api/v1/docs-json`.

## Requirements represented

| Requirement | Evidence | Status |
|---|---|---|
| FR-05 account registration/authentication/recovery | Integration tests for register, verify, login, logout, reset, session revocation | API implemented; web UI pending |
| BR-10 account lifecycle | Single-use verification/reset tokens, expiry, session revocation on reset | Implemented |
| BR-03 ownership/roles | Session guard and admin guard; private `/me` owner-only | Foundation implemented |
| NFR-01 security baseline | Argon2id, opaque session tokens, CSRF/Origin checks, rate limits, no token logging | Partial; no security audit |
| NFR-09 privacy/logging | No email/token/password in logs; generic auth responses | Partial |

## Data and security defaults

- Password: 12–128 characters, no trim/composition rules, Argon2id with
  19 MiB memory, time cost 2, parallelism 1.
- Verification token: 32 random bytes, SHA-256 hash stored, 24h expiry,
  single-use, old unconsumed verification tokens revoked on resend.
- Reset token: 32 random bytes, SHA-256 hash stored, 15m expiry, single-use;
  reset revokes all sessions and other reset tokens.
- Session: 32 random bytes, SHA-256 hash stored, host-only HttpOnly cookie,
  SameSite=Lax, Secure in production; idle 24h/absolute 7d; admin 30m/8h.
- CSRF: session-bound token for authenticated requests; signed short-lived
  anonymous token for login/register/recovery; strict Origin allowlist for all
  unsafe methods.
- Rate limits: registration 5/h/IP; login failures 5/15m/account and
  30/15m/IP; resend 3/h/account + 20/h/IP; recovery 3/h/account + 20/h/IP.
- Admin bootstrap: explicit local CLI, no default credential; revokes existing
  sessions when the account is updated.

## Changed files (high level)

- `apps/api/prisma/schema.prisma` and migration
  `20261211081722_m2_auth/migration.sql`.
- `apps/api/prisma/bootstrap-admin.ts`.
- `apps/api/src/auth/` (controller, service, DTOs, token/password helpers,
  mail, rate limits, guards, decorators).
- `apps/api/src/platform/config/env.ts`, `app.setup.ts`, `app.module.ts`.
- `apps/api/test/auth.integration.spec.ts`, `apps/api/test/mailpit.ts`,
  `apps/api/src/auth/token.spec.ts`.
- `.env.example`, `apps/api/vitest.integration.config.ts`, `.github/workflows/ci.yml`.
- Root scripts for `admin:bootstrap`.

## Commands actually run

```powershell
pnpm db:generate
pnpm --filter @diyarpooy/api exec prisma migrate dev --create-only --name m2_auth
pnpm --filter @diyarpooy/api exec prisma migrate deploy
pnpm test:unit
pnpm test:integration
pnpm typecheck
pnpm lint
pnpm build
pnpm --filter @diyarpooy/api exec tsx prisma/bootstrap-admin.ts
```

Local Mailpit was used at `127.0.0.1:3525` (SMTP) and
`127.0.0.1:8025` (HTTP API).

## Test evidence

| Check | Result | Evidence |
|---|---|---|
| Unit tests | PASS | 6 tests: catalog normalization + CSRF token/password-ish helpers |
| Integration tests | PASS | 16 tests: 10 catalog (including Swagger) + 6 auth against real PostgreSQL |
| Typecheck | PASS | API and web |
| Lint | PASS | Repository lint |
| Production build | PASS | Nest build + Next build |
| Migration apply | PASS | 3 migrations applied to dev and test databases |
| Admin bootstrap | PASS | Local CLI created/updated an admin and revoked sessions |
| Mailpit delivery | PASS | Verification/reset messages retrieved through Mailpit API |

No auth web UI E2E, admin content publication, media, account deletion,
backup/restore, accessibility, performance/load or security audit has been run.
Those remain NOT RUN.

## Limitations / open risks

- No login/register/verify/reset web pages yet; that is the next M2 branch.
- No admin content CRUD/publish/media endpoints or UI yet.
- `PATCH /me`, account deletion and email change are not implemented in this
  branch.
- Rate-limit rows are not pruned by a background job yet.
- Session cleanup relies on request-time checks; no scheduled prune job.
- CSRF 429 responses do not yet include a computed `Retry-After` header.
- No trusted-proxy configuration audit; rate-limit IP keys depend on the proxy
  setup.
- No external email provider, real domain, legal/privacy review or security
  audit.
- Swagger describes implemented routes only; it is not the full target OpenAPI
  contract.
- The full M2 acceptance gate and RTM remain Planned/NOT RUN.

## Next tasks

1. Review this auth API branch and merge it through a PR.
2. Build the fa/en auth web pages and auth-aware header.
3. Add auth E2E flows through Mailpit.
4. Continue with admin content publication and media.
