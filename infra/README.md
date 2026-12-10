# Infrastructure

- `compose/` — local and production Docker Compose manifests (planned).
- `proxy/` — Caddy/Nginx reverse proxy configuration (planned).

Local development targets PostgreSQL, private S3-compatible storage, Mailpit and
one public origin. No production secrets belong in this directory.
