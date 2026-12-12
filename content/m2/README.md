# M2 content pack

Five bilingual places in two destinations, plus the destination and category
records they need. The pack is imported as **drafts only**; it never changes a
published version.

## Files

| File | Purpose |
|---|---|
| `catalog.json` | Records, fa/en text, coordinates, sources and review provenance |
| `review-checklist.md` | What the owner must verify before approval |
| `media/README.md` | Media rights and upload requirements |
| `media/candidates.md` | Recommended Commons files, licences and copy-paste fields |
| `media/candidates.json` | Machine-readable version of the same candidates |

## Lifecycle

```powershell
# 1. Create or refresh drafts from this pack (idempotent, published rows untouched)
pnpm content:import

# 2. Inspect draft, publication and media readiness
pnpm content:status

# 3. Review text and open every source, then record the sign-off
#    (also syncs the approved dates into the drafts)
pnpm content:approve -- --reviewer "Reviewer name"

# 4. Publish in dependency order (category -> destinations -> places)
pnpm content:publish
```

`content:import` keeps media that was attached to an existing draft through the
admin UI. Media is never defined in `catalog.json`. Text, sources and coordinates
are owned by `catalog.json`: if you plan to re-import, edit the file rather than
the admin editor, or your editor changes will be replaced by the file.

`content:publish` refuses to run while:

- `review.status` is not `approved`;
- any source still has a non-ISO `checkedAt` (the default is
  `owner-review-pending`);
- a destination or place has no attached media;
- a place has no coordinates or published parents.

Run `pnpm content:publish -- --dry-run` to check the gates without writing.

## What this pack is not

- It is not verified content. Network access was unavailable while it was
  prepared, so every source is marked `owner-review-pending` until a human opens
  it.
- It does not include photographs. Licensed media must be uploaded through the
  admin media library.
- It does not modify or delete fixture seed data. Slugs and IDs are separate from
  the demo fixtures.
