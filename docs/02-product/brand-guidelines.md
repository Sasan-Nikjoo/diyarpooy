# Diyarpooy — Brand guidelines

Revision: 0.3 (creative concept v0.1) | Status: proposed, not final design system | Date: 2026-12-08

## Verbal identity

- Use **Diyarpooy** in English and **دیارپوی** in Persian; use lowercase `diyarpooy` for technical identifiers. Do not translate the name literally or introduce spelling variants.
- Proposed tagline: **Discover Iran. Your Way.** / **ایران را به سبک خودت کشف کن.**
- Voice: welcoming, clear, curious, respectful, calm and informative. Use concise action-oriented UI copy and avoid unsupported superlatives, unsafe assurances and commercial language.
- Do not imply official affiliation, paid tours or guaranteed availability. Label source and last-checked date for changing travel facts. Do not invent information.

| Context | English | Persian |
|---|---|---|
| Hero title | Discover Iran. Your Way. | ایران را به سبک خودت کشف کن. |
| Hero supporting copy | Explore remarkable places, save your favorites and build your own itinerary. | دیدنی‌های ایران را کشف کن، مکان‌های موردعلاقه‌ات را ذخیره کن و برنامه سفرت را بساز. |
| Primary CTA | Explore destinations | کشف مقصدها |
| Secondary CTA | Plan your trip | برنامه‌ریزی سفر |
| Save action | Save place | ذخیره مکان |
| Empty state | No saved places yet. Explore and save your favorites. | هنوز مکانی ذخیره نکرده‌ای. دیدنی‌ها را کشف کن و علاقه‌مندی‌هایت را ذخیره کن. |
| Map fallback | Map unavailable. You can still view the place details. | نقشه در دسترس نیست. همچنان می‌توانی جزئیات مکان را ببینی. |

## Logo direction

Concept: a circular explorer emblem combining a mountain silhouette, a winding route and a sun or horizon marker. Pair it with the canonical wordmark. The mountain signifies landscape, the route signifies personal planning and the circle signifies exploration. Prefer simple geometry, balanced whitespace and no national/official seal resemblance.

Future deliverables: primary lockup, localized wordmarks, symbol-only mark, monochrome variants, favicon and social preview assets; source SVG and raster exports. Test small sizes, light/dark backgrounds, clear space (initially one quarter of symbol width), and correct Persian joining. Do not stretch, rotate, add effects or substitute colors without review. No production logo assets are included in this documentation package.

## Color palette (proposed)

| Token | Hex | Role |
|---|---|---|
| `brand-primary` | `#153D35` | Deep Forest; primary buttons, headings, brand surfaces |
| `brand-secondary` | `#377D71` | Persian Teal; secondary interactions and accents |
| `brand-accent` | `#D3A468` | Desert Gold; decorative highlights; dark text on gold |
| `surface-muted` | `#E8DEC7` | Warm Sand; secondary backgrounds |
| `surface-base` | `#F8F7F2` | Soft Ivory; page background |
| `text-primary` | `#252D2A` | Charcoal; body text |

These are brand seed tokens, not a complete semantic design system. Define hover/focus/disabled/error/success tokens during UI design. Test WCAG 2.2 AA contrast for actual pairings; do not use gold as small text on ivory. Provide non-color cues for states and visible focus. Dark-mode support is not an MVP requirement.

## Typography and internationalization

Candidate families: Inter (Latin) and Vazirmatn (Persian), with system fallbacks. Confirm licensing, self-hosting and font performance before implementation. Use localized fonts and correct `lang` and `dir`, CSS logical properties, and mixed-direction handling for numbers, URLs and coordinates. Start with 16px body text and comfortable Persian line height; final type scale and responsive sizes belong to the design system. Do not add letter-spacing to Persian text or break joining. Both languages receive equal visual priority.

## Photography and art direction

Modern editorial travel design: authentic location imagery, spacious layouts, natural light, architectural geometry, landscape and cultural details. Avoid generic or misleading stock imagery; never imply a photo depicts a place unless verified. Store author, source, license and localized alt text; comply with file-specific attribution and reuse requirements. Use consistent image ratios and responsive optimized media. Reference imagery in conversations is not licensed product content by default.

## UI direction

Public website: strong editorial hero, discovery search, destination cards, place details with gallery and map fallback. Private planner: structured day-by-day list, clear hierarchy and keyboard-accessible reorder controls. Admin: functional and restrained, with bilingual draft/publish checks. Use consistent spacing, accessible controls, responsive layouts and localized metadata. Exact layout, components and motion remain UI/UX work.

## Review and implementation handoff

- [x] Owner selected the name Diyarpooy / دیارپوی.
- [ ] Confirm domain and name clearance.
- [ ] Review tagline, logo concept, palette and typography with owner.
- [ ] Create actual vector logo assets, favicon, localized wordmarks and design tokens.
- [ ] Test contrast, RTL/LTR layouts, typography and accessible interactions.
- [ ] Validate sample pages and update PRD/SRS only if requirements change.

Do not treat this brief as implementation or as a final brand approval. See [product identity](product-identity.md) for naming and domain status.
