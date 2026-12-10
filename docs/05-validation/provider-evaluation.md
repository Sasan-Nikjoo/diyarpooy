# Diyarpooy — Provider evaluation and cost worksheet

Revision 0.4 | Desk research dated 2026-12-08 | All provider selections pending.

## Hosting options

| Candidate | Operating model | Advantages | Risks/unknowns |
|---|---|---|---|
| Liara PaaS + DBaaS | Separate web/api services and managed DB | Lower operational effort, Docker and S3-compatible storage documented | Runtime/build limits, private network, backup retention, actual cost and external reachability untested |
| Chabokan | Iranian hosting candidate | Alternative quotation and PaaS comparison | Verify exact Docker/PostgreSQL/backup/CI capabilities and pricing |
| ArvanCloud or other Iranian VPS | Docker Compose with reverse proxy; DB managed separately or self-managed | Full control, fewer service units | OS patches, TLS, disk, backup, access and monitoring owned by developer; single point of failure if all on one host |

Compare pass/fail gates first (terms/eligibility, permitted content, TLS, public reachability from both audiences, DB privacy, CI path, export/restore, budget), then score eligible candidates: monthly TCO 30%, reliability/reachability 25%, maintenance effort 20%, deployment 15%, portability 10%. Score 1–5 using evidence only; unverified = unknown, not zero or pass.

## Pricing snapshot, not quotation

Official Liara pricing page https://liara.ir/pricing/ accessed 2026-12-08: base PaaS 512 MiB 750,000 toman/month (values here are toman, not rial); 1 GiB 1,300,000; base DBaaS 512 MiB 750,000; object storage advertised 475,000. Example web 1 GiB + API 512 MiB + DB 512 MiB + object storage = 3,275,000 toman/month. Example 2 GiB VPS listed 1,475,000/month, 4 GiB 2,650,000/month before extras. These are not verified adequate resources and exclude domain, email, map, backup extras, traffic, taxes, IPv4 where applicable, staging and other charges. Some cached provider pages show different old prices; use fresh official checkout/quote before approval. Do not buy yet.

TCO = runtime + DB + storage + bandwidth/egress + backup + map + transactional email + domain/12 + staging + applicable tax/IP fees. Record monthly ceiling and one-time PoC ceiling separately; unknown amounts block paid PoC. Compare 1/3/12-month costs, plan resource quotas, cancellation and data export. Build in CI if runtime memory insufficient; test measured memory/CPU before choosing.

## Map candidates

Neshan developer platform https://platform.neshan.org/docs (direct documentation retrieval unavailable during this review; vendor repository https://github.com/NeshanMaps/Neshan-MCP points there). Verify browser SDK/tiles, terms, origin key restrictions, tariffs and international accessibility. Leaflet plus permitted OSM-derived tiles provides portable rendering; do not confuse library with tile hosting. OSM public tiles best effort, attribution mandatory, no bulk downloads/prefetch; public Nominatim maximum 1 request/s per app and no client autocomplete. Neither required for runtime catalog search; stored coordinates suffice. No public-tile load tests or scraping. See https://operations.osmfoundation.org/policies/tiles/ and https://operations.osmfoundation.org/policies/nominatim/.

## Evidence worksheet

For each candidate record: provider/plan, region, quote URL/date/currency, RAM/CPU/disk, build/registry limits, private DB, backup schedule/expiry/restore/export, TLS/DNS, egress/email limits, map attribution/key policies, test network locations and outcomes, cancellation/overage, projected monthly total, owner budget decision. Mark unknowns explicitly.

## Other references

- Liara docs: https://docs.liara.ir/ ; Chabokan: https://chabokan.net/ ; ArvanCloud: https://www.arvancloud.ir/ .
- OWASP session management: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html ; password recovery: https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html .
- WCAG 2.2: https://www.w3.org/TR/WCAG22/ ; Web Vitals: https://web.dev/articles/vitals .
- Domain registration: https://www.nic.ir/ and https://lookup.icann.org/en . Registry/brand checks pending; no name clearance implied.
