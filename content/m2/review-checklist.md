# M2 content review checklist

Owner review is required before `pnpm content:approve`. Open every source below;
the preparation environment had no outbound network, so none of them were
re-verified and every `checkedAt` is `owner-review-pending`.

## 1. Identity and structure

- [ ] Slugs are final and match the intended public URLs: `shiraz`, `tehran`,
      `persepolis`, `nasir-al-mulk-mosque`, `vakil-bazaar`, `golestan-palace`,
      `azadi-tower`, `heritage`.
- [ ] Each place is assigned to the intended destination and category.
- [ ] No record reuses the M1 fixture IDs or the `isfahan` slug.

## 2. Sources to open

| Record | Sources |
|---|---|
| `category/heritage` | https://whc.unesco.org/en/list/ · https://en.wikipedia.org/wiki/World_Heritage_Site |
| `destination/shiraz` | https://www.britannica.com/place/Shiraz · https://en.wikipedia.org/wiki/Shiraz |
| `destination/tehran` | https://www.britannica.com/place/Tehran · https://en.wikipedia.org/wiki/Tehran |
| `place/persepolis` | https://whc.unesco.org/en/list/114 · https://en.wikipedia.org/wiki/Persepolis |
| `place/nasir-al-mulk-mosque` | https://en.wikipedia.org/wiki/Nasir_al-Mulk_Mosque · Persian Wikipedia article |
| `place/vakil-bazaar` | https://en.wikipedia.org/wiki/Vakil_Bazaar · Persian Wikipedia article |
| `place/golestan-palace` | https://whc.unesco.org/en/list/1422 · https://en.wikipedia.org/wiki/Golestan_Palace |
| `place/azadi-tower` | https://en.wikipedia.org/wiki/Azadi_Tower · Persian Wikipedia article |

## 3. Facts to confirm

- [ ] Persepolis: Achaemenid ceremonial capital, reliefs mainly from Darius I and
      successors, UNESCO listing.
- [ ] Nasir al-Mulk Mosque: Gowd-e Araban quarter, Qajar period, stained glass and
      pink tilework.
- [ ] Vakil Bazaar: historic centre of Shiraz, Zand period, covered passages and
      caravanserais.
- [ ] Golestan Palace: central Tehran, Qajar complex, UNESCO listing.
- [ ] Azadi Tower: western Tehran, inaugurated in 1971 (1350 SH).
- [ ] Shiraz and Tehran: wording does not overstate what the sources say.
- [ ] Coordinates for every destination and place are on the intended site.
- [ ] Persian text is natural, consistent in tone and not a literal machine
      translation.

## 4. Media rights

For each destination and place:

- [ ] Image is owned by the project, CC0/CC BY/CC BY-SA, or has written
      permission.
- [ ] `creator`, `license`, `attribution` and `sourceUrl` are accurate.
- [ ] Attribution text is exactly what the licence requires.
- [ ] No watermark, logo, personal data or identifiable person without consent.
- [ ] Persian and English alt text describe the image, not the place in general.

Recommended Commons files for all seven records, with creator/licence/attribution
and download links, are in `content/m2/media/candidates.md`. Check the source page
before uploading; the recommendation is not a licence review.

Upload and attach media in the admin UI:
`/{locale}/admin/media`, then `/{locale}/admin/places/{id}`.

## 5. Approval and publication

```powershell
pnpm content:status
pnpm content:approve -- --reviewer "Reviewer name"
pnpm content:publish -- --dry-run
pnpm content:publish
```

- [ ] `content:approve` is run only after sections 1–4 are complete. It sets every
      source `checkedAt` to the approval date and syncs the drafts automatically.
- [ ] `content:publish -- --dry-run` reports no missing media or unverified
      sources.
- [ ] After publication, both locales render the records and the public media
      endpoint returns the attached images.
