# Deployment, operations and runbook
Target: single Iranian Linux VPS, reverse proxy Caddy/Nginx (choose Caddy unless provider constraints), Docker Compose, separate persistent PostgreSQL + private S3-compatible storage, one web/API replica. Local object storage/mail adapters; production provider chosen after evidence, not pre-purchased. Managed PaaS fallback if approved and better operational fit. VPS 4GiB starting sizing hypothesis; measure actual RAM/CPU/storage. No public DB/storage admin port. HTTPS edge, firewall allow SSH restricted + 80/443, SSH keys, updates and least privilege. Use Docker private network and explicit healthchecks. Off-host encrypted backups required even if VPS holds DB. Local/prod config separate, staging isolated DB/bucket/credentials, no real data in staging.

## Environment contract
| Variable | Purpose / boundary |
|---|---|
| NODE_ENV, PORT | process runtime |
| PUBLIC_ORIGIN | exact trusted browser origin for CSRF and URLs |
| API_INTERNAL_URL | web server only, private API URL |
| DATABASE_URL | API only |
| SESSION_HMAC_SECRET, CSRF_SECRET, RATE_LIMIT_SECRET | independent random secrets, API only |
| SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM | API only; Mailpit local |
| S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY, S3_SECRET_KEY | private media API only |
| DELETION_LEDGER_ENDPOINT, DELETION_LEDGER_BUCKET, DELETION_LEDGER_ACCESS_KEY, DELETION_LEDGER_SECRET_KEY | separate restricted store; never same restored volume |
| NEXT_PUBLIC_TILE_URL, NEXT_PUBLIC_TILE_ATTRIBUTION, NEXT_PUBLIC_TILE_MODE | browser-safe map config; fixture default local; no private provider key |
| LOG_LEVEL, LOG_RETENTION_DAYS | structured log config |
| BACKUP_TARGET, BACKUP_ENCRYPTION_KEY | backup job only; separate credentials |

Production config must fail startup on missing mandatory secrets, fixture mode, unsafe origin or insecure cookie setting; if map not configured use explicitly unavailable mode until release gate, not fake tiles. No credentials in build args, client bundles or logs. Validate env on startup. Build map public config per environment or serve trusted runtime config; no secret NEXT_PUBLIC_.

## Commercial font asset

The web UI uses the owner-licensed Ravagh Pro variable font. It is **not** in the
repository and must not be published as a CI artifact because the licence forbids
redistribution. Before building the production web image, inject the licensed file
from private storage:

```text
apps/web/public/fonts/ravagh/RavaghVF.woff2
```

Confirm that the licence covers the production domain and commercial level. The
`@font-face` rule falls back to Inter/Vazirmatn/system fonts if the file is
missing, so a build without it succeeds but is not brand-correct. Never put the
font in a public bucket, public repo or public package. Keep the licence PDF and
order reference with the project records, not in the public repository.

## Release procedure
1. Owner approves provider/price/account/domain; record actual quotes, connectivity from both regions, terms, backup retention and email. Verify capacity and TLS. No payment by agent unless explicitly authorized.
2. Provision isolated staging via authorized workflow, install supported Docker and proxy, set secrets out of repo, test health/DB/storage/mail. Build tagged images in CI, deploy same tested image digest, configure environment. If public map config differs, use runtime config; do not silently rebuild untested release.
3. Run migrations with restricted migration credentials; test backup first. Start services; check `/api/v1/health/live`, `/api/v1/health/ready`, public fa/en, login/favorites/trip/admin smoke with synthetic account, TLS, no DB exposure. Test mail and map manually. Keep private smoke accounts separate.
4. Release approval gate; apply production with backup, watch errors and readiness. Roll back to previous image if compatible; if migration incompatible stop writes, use forward fix or owner-approved recovery. Never overwrite live DB without approval. Keep known-good image and manifest.

## Observability and incidents
JSON logs with request ID, route template, status, duration, error code; avoid raw URL/query/body/credentials, IP/email/private trip values. Restricted audit events admin publish/unpublish and security failure with minimal IDs; retention 14/30d targets. Health live process only; ready checks DB and required storage (bounded), external map/mail not fatal for public browse. Monitor uptime, 5xx, p95, CPU/RAM, disk, DB connections, backup age and mail failure; simple health monitor and alerts to owner. Candidate alert thresholds 5xx>2%/5m, disk>80%, backup age>24h; tune after measurement. Never claim active monitor until configured. On incident: stop affected writes if integrity risk, preserve redacted logs, assess blast radius, rollback/fix, rerun smoke, document postmortem. Patch dependencies monthly or urgent security issue, rotate secrets on exposure.

## Backup / restore
Daily encrypted pg_dump (custom format) + media object backup/versioned manifest, protected off-host, retention <=30d target, verify checksum, access limited. Deletion ledger separately durable and retained through maximum backup lifetime. Restore into isolated environment (never over live): verify integrity, restore DB, media and migrations compatible, replay all deletion intents before opening traffic, revoke restored sessions/tokens, compare counts/relations and sample assets; measure elapsed and backup age, smoke both locales. RPO/RTO evidence required. Document provider-specific commands and schedule after selection. Remove expired backups and ledger entries only when no recoverable copy needs them. On deletion ledger unavailable fail closed for deletion and restore publication.
