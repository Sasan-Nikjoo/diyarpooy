# Design system — baseline tokens and component inventory
Visual direction: modern editorial travel; warm photographs, quiet surfaces and original geometric mountain/path mark (working concept, no final trademark clearance). No external image/logo copied from screenshots. Primary typeface **Ravagh Pro** (commercial, licensed by the project owner from fontiran.com) is loaded from a locally installed variable WOFF2 at `/fonts/ravagh/RavaghVF.woff2`; the file is gitignored because the public repository must not redistribute it. Fallback stack: Inter, Vazirmatn, system UI. Typography hierarchy: hero clamp(2rem,4vw,3.5rem), h1 2rem, h2 1.5rem, h3 1.125rem, body 1rem, secondary .875rem. FA line height ~1.8, EN ~1.55, headings ~1.25-1.5. Use font stacks if assets unavailable; avoid build-time external font dependency. See `apps/web/public/fonts/ravagh/README.md` for installation and licence limits.

| Token | Value | Use |
|---|---|---|
| brand-primary | #153D35 | primary buttons/header; ivory on forest |
| brand-secondary | #377D71 | accent borders/icons, verify contrast before text |
| accent-gold | #D3A468 | decorative, dark text on gold |
| surface-warm | #E8DEC7 | secondary surface |
| background | #F8F7F2 | main page |
| surface | #FFFFFF | cards/forms |
| text | #252D2A | body text |
| muted | #52635D | secondary text |
| border | #C9D0C9 | decorative boundaries; stronger border for controls |
| error | #A52A24 | error with icon/text |
| focus | #153D35 | 2px visible outline + offset; use alternate light ring on dark |

Spacing 4,8,12,16,24,32,48,64px. Radius 8 controls/12 cards/16 panels. Breakpoints 640/768/1024/1280; container 1280 max; gutters 16 mobile/24 tablet/32 desktop. Grid 1/2/3 columns, image ratio 4:3 cards and 16:9 hero; set dimensions and lazy-load below fold. Reduced motion respected. Do not use gold-on-white for small text; check actual contrast >=4.5:1 normal text and 3:1 large/UI where applicable.

Reusable components: Header, Footer, LocaleSwitcher, SearchBox, FilterBar, Pagination, DestinationCard, PlaceCard, ImageGallery, Attribution, Breadcrumbs, SaveButton, MapPanel, MapFallback, DatePicker, TripCard, DaySelector, ItineraryItem, MoveDialog, ConfirmDialog, FormField, StatusMessage, Skeleton, EmptyState, ErrorState, AdminTable, ContentEditor, MediaPicker. Each has default/focus/hover/disabled/loading/error as applicable, localized text and keyboard behavior. Prefer accessible primitives, no dependency on proprietary design toolkit; Tailwind + own components. Document actual implemented tokens and screenshots in repo.
