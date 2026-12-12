# Local admin access runbook

Scope: local development only. This runbook never contains real credentials;
keep them in `.env`, which is gitignored.

## Environment variables

Add these to `.env` (see `.env.example`):

| Variable | Rule |
|---|---|
| `ADMIN_EMAIL` | Valid email; stored lowercase and normalized |
| `ADMIN_PASSWORD` | 12–128 characters |
| `ADMIN_DISPLAY_NAME` | Optional; defaults to `Diyarpooy Admin` |
| `ADMIN_LOCALE` | `fa` (default) or `en` |

```dotenv
ADMIN_EMAIL=you@example.test
ADMIN_PASSWORD=change-this-local-password
ADMIN_DISPLAY_NAME=Diyarpooy Admin
ADMIN_LOCALE=fa
```

Session lifetimes are separate settings:

| Variable | Default | Meaning |
|---|---|---|
| `ADMIN_SESSION_IDLE_MINUTES` | 30 | Inactivity timeout |
| `ADMIN_SESSION_ABSOLUTE_HOURS` | 8 | Hard session lifetime |

## Create or update the account

```powershell
docker compose up -d postgres
pnpm admin:bootstrap
```

What the command does:

- creates the user if the normalized email does not exist;
- updates password, display name, locale and `admin` role if it exists;
- marks the account verified;
- **revokes every existing session for that account**.

There is no default administrator and no seeded admin password.

## Sign in

```text
http://localhost:3000/fa/login
http://localhost:3000/en/login
```

The admin area is available at `/{locale}/admin` and the header shows the admin
link only for accounts with the `admin` role.

## Change the password

1. Edit `ADMIN_PASSWORD` in `.env`.
2. Run `pnpm admin:bootstrap` again.
3. Sign in with the new password; old sessions are already revoked.

Never reuse a password from another service. The bootstrap password is stored in
plain text in `.env`, so treat `.env` as a local secret.

## Add another administrator

The CLI manages one account per run, selected by `ADMIN_EMAIL`:

1. Change `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_DISPLAY_NAME` and
   `ADMIN_LOCALE` in `.env`.
2. Run `pnpm admin:bootstrap`.
3. Restore the values for the first administrator if you still need them.

Repeat for each account. Roles are not managed in a UI yet; users created through
registration are normal users, not admins.

## Remove an administrator

There is no removal command yet. Do not run ad-hoc `DELETE` statements against a
shared database. Record the need as a backlog task instead; removal should revoke
sessions and preserve referential history.

## Troubleshooting

| Symptom | Check |
|---|---|
| `Missing ADMIN_EMAIL` / `ADMIN_PASSWORD` | Variables are absent, commented out or not in the `.env` used by the command |
| `ADMIN_PASSWORD must be between 12 and 128 characters` | Password length |
| Bootstrap succeeds but admin link is missing | Signed-in account is not the admin email, or the session predates the change; sign in again |
| `password authentication failed` | PostgreSQL container is down or `DATABASE_URL` points elsewhere |
| Admin page redirects to login | Session expired, cookie blocked, or API not reachable |

## Security rules

- Never commit `.env`, paste its contents into an issue, or log admin tokens.
- Do not use the local bootstrap password in staging or production.
- Do not create accounts on behalf of real people or use production personal data
  for testing.
- Before any shared environment, set unique credentials through the deployment
  secret mechanism, not a committed file.
