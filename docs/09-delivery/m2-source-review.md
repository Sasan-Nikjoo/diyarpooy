# M2 source review

Date: 2026-12-12 | Project: TDP-001
Scope: source and coordinate review of the eight M2 records in
`content/m2/catalog.json`.

Status: review completed with fixes; owner accepted the two unopened source
families, approved the content as Sasan on 2026-12-12, and all eight records were
published.

## Method

- Direct fetch of the UNESCO World Heritage pages for Persepolis (114) and
  Golestan Palace (1422).
- Direct fetch of Persian Wikipedia articles and the Persian Wikipedia API for
  Shiraz, Tehran, Persepolis, Nasir al-Mulk Mosque, Vakil Bazaar, Golestan Palace
  and Azadi Tower.
- Cross-check of coordinates against the Persian Wikipedia coordinate API and
  UNESCO site coordinates.
- The English Wikipedia domain returned a transport error from this environment,
  and Britannica returned HTTP 403. Their facts were cross-checked against the
  accessible UNESCO/Persian Wikipedia material instead of being claimed as
  opened.

## Findings and fixes

| Record | Finding | Action |
|---|---|---|
| `destination/shiraz` | Coordinates placed the pin about 5 km east of the city centre; `29.5918, 52.5837` is not the historic centre | Changed to `29.6167, 52.5333` |
| `destination/tehran` | "Largest city" can mean area; source says most populous | Changed fa/en to "پرجمعیت‌ترین" / "most populous" |
| `place/persepolis` | "North of Shiraz" is imprecise; the site is northeast; coordinates were slightly off | Changed to "شمال شرقی"/"northeast"; coordinates set to UNESCO `29.9344, 52.8903` |
| `place/nasir-al-mulk-mosque` | Gowd-e Araban, Qajar period, pink tilework, stained glass and coordinates confirmed | No change |
| `place/vakil-bazaar` | Longitude was about 350 m west of the bazaar; Zand origin and central location confirmed | Changed to `29.6150, 52.5468` |
| `place/golestan-palace` | UNESCO describes a garden around the complex; coordinates were slightly off | Changed plural "gardens" to singular; coordinates set to UNESCO `35.6804, 51.4205` |
| `place/azadi-tower` | West Tehran, 1971/1349 SH and coordinates confirmed | No change |
| `category/heritage` | Generic definition consistent with the World Heritage list | No change |

## Source checks

| Source | Result |
|---|---|
| https://whc.unesco.org/en/list/114 | Opened; confirms Darius I, 518 BCE, Achaemenid capital, palace complex |
| https://whc.unesco.org/en/list/1422 | Opened; confirms central Tehran, Qajar complex, garden, UNESCO listing |
| Persian Wikipedia: تخت جمشید، کاخ گلستان، شیراز، تهران، مسجد نصیرالملک، بازار وکیل، برج آزادی | Opened through article/API fetches; facts and coordinates cross-checked |
| English Wikipedia URLs in the pack | NOT OPENED (transport error from this environment) |
| Britannica Shiraz/Tehran URLs in the pack | NOT OPENED (HTTP 403 from this environment) |

The two NOT OPENED source types are reputable references but were not directly
read in this review. A human editor may still want to open them before approving,
especially because the pack lists them as sources.

## Text and media

- Persian text was checked for grammar and consistency with the sources; no
  machine-translation artefacts were found.
- English text was checked for the same claims as the Persian text.
- All seven destination/place records have one media item with fa/en alt text.
- Media creator, licence, source page and attribution were previously read from
  the Commons API; the files were visually checked in a contact sheet.
- Media licence pages should still be re-opened by the owner before public
  deployment; the pack records the licence metadata but does not replace a
  rights review.

## Commands run

```powershell
pnpm content:import
pnpm content:status
```

Import result after the fixes: 5 records updated, 3 unchanged; all seven
destination/place records still show `media=1`. Published versions were not
modified.

## Conclusion

No blocking factual errors remain in the reviewed text after the fixes. The owner
accepted the caveat that the English Wikipedia and Britannica links could not be
opened from this environment, approved the content as Sasan on 2026-12-12, and
published all eight records. Public catalog and media checks passed; the two
source families remain candidates for a later spot-check.
