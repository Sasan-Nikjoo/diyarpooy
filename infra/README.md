# Infrastructure

- `compose/` — local and production Docker Compose manifests (planned).
- `proxy/` — Caddy/Nginx reverse proxy configuration (planned).

## Local stack

Copy the environment contract first:

```powershell
Copy-Item .env.example .env
```

Start the local services:

```powershell
docker compose up -d postgres minio minio-init mailpit caddy
docker compose ps
```

The browser-facing proxy is `http://localhost:3000` (Caddy). During local
development Next.js runs on the host at `localhost:3002` and NestJS at
`localhost:3001`; Caddy forwards `/api/v1/*` to the API and everything else to
the web app.

| Service | Local endpoint |
|---|---|
| Caddy | `http://localhost:3000` |
| PostgreSQL | `localhost:5432` |
| MinIO API | `http://localhost:9000` |
| MinIO console | `http://localhost:9001` |
| Mailpit SMTP | `localhost:3525` |
| Mailpit UI | `http://localhost:8025` |

Stop the stack:

```powershell
docker compose down
```

Remove volumes only when you intentionally want a clean database and object
store (this is destructive local data loss):

```powershell
docker compose down -v
```

## Registry mirrors

Docker Hub is not reachable from the current local network. `.env` therefore
selects mirrors:

```ini
DOCKER_REGISTRY=docker.arvancloud.ir
MINIO_REGISTRY=docker.iranserver.com
```

Use `docker.io` in CI or on networks with direct Docker Hub access. Never put
production credentials or registry tokens in this directory.
