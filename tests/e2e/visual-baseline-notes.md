# Visual baseline notes

These notes are completed from the generated 390 px, 768 px, and 1440 px local acceptance captures plus the single successful 768 px live-reference capture. They assess structural, layout, color-role, surface, and typography alignment; no pixel-parity claim is made.

## Theme-alignment comparison

The local and reference 768 px captures were inspected side by side after the final theme correction. A sampled reference histogram is dominated by `#12100b` for the page, `#1a1610` and `#211d17` for section/card surfaces, `#3a3024` for restrained borders, `#e25822` for the red-orange accent, `#ece4d8` for cream headings, and gray-beige values around `#a79b8c` for secondary text. The local semantic token system now uses those same roles and values instead of the previous light cream, white, blue, and serif treatment.

- Page and surfaces: `--color-page: #12100b`, `--color-surface: #1a1610`, `--color-surface-raised: #211d17`, and `--color-surface-emphasis: #171510`. Alternating modules remain subtle rather than becoming unrelated colored bands.
- Text and accent: headings are `#ece4d8`, body text is `#d6cfc3`, muted text is `#a79b8c`, the accent is `#e25822`, and hover/focus uses the brighter `#f06b32`. Accent-filled controls use `#12100b` text.
- Contrast: on the darkest-to-lightest regular backgrounds, headings range from 15.08:1 to 13.29:1, body text from 12.29:1 to 10.83:1, muted text from 6.98:1 to 6.15:1, and orange accent text/focus from 5.12:1 to 4.51:1. Accent-button text is 5.12:1. Each tier color is at least 7.39:1 on the raised card surface.
- Typography: body copy remains a readable local/system sans stack. Display headings use the local condensed stack `Impact`, `Haettenschweiler`, `Arial Narrow Bold`, `Arial Narrow`, `Franklin Gothic Condensed`, then Arial/sans fallbacks. Page, section, card, and article headings render bold and uppercase; eyebrows, navigation, metadata, buttons, captions, and footer headings use compact uppercase tracking.
- Components and density: the header, mobile navigation, primary/secondary buttons, cards, tables, FAQ rows, article rail, CTA bands, and footer all use the dark surface hierarchy. Radii and shadows remain restrained. The exact existing module order, content volume, image mapping, grids, table widths, responsive transitions, and interactions are unchanged.
- Intentional differences: the reference has a larger published corpus and therefore more cards/rows and a taller 768 px page (`11996` px versus local `9847` px). Local copy and official Corsair Cove media remain original. No Grain Rot branding, prose, game data, or assets are used.

## Local baseline evidence

- Header category navigation: the shared shell keeps the Corsair Cove Wiki identity, the approved eight-category order, a compact mobile menu below 72rem, and inline category navigation at desktop width.
- Hero density: the homepage opens with an editorial wiki summary, three direct task actions, a dated official Steam release/review snapshot, three compact facts, and one official image. It is deliberately content-dense and does not consume a full viewport.
- Homepage module order: hero, official media, latest updates, featured guides, journey, category explorer, game overview, game facts, buildings, population, trading, resources, Golden City, FAQ, final CTA.
- Module rhythm and card families: alternating page sections separate the hero/media, empty editorial state, featured article, numbered journey, image-led category cards, tables, small entity cards, FAQ disclosures, and closing CTA without introducing unrelated motifs.
- Containers, columns, and rail: wide content remains centered; approved card groups transform from one column to two at tablet width and three at desktop width. The article changes from a single readable column with a mobile disclosure TOC to a main column plus sticky desktop rail at 64rem.
- Article rhythm: breadcrumbs precede title/meta/deck, then the featured image, responsive TOC, generated MDX headings/tables/callout/FAQ content, adjacent navigation, honest related-content state, and all-guides path.
- Footer grouping: the dense shared sitemap groups wiki navigation, game status, site identity, categories, published guides, official resources, community status, and legal notes.
- Responsive transformations: 320 px and 390 px use the keyboard-operable menu, one-column content, scroll-contained tables, and mobile TOC; 768 px uses the approved two-column card rhythm; 1440 px exposes desktop navigation, three-column eligible grids, and the article rail.
- 200% reflow method: Playwright runs a 640×450 CSS-pixel layout viewport at `deviceScaleFactor: 2`, producing a 1280×900 physical-pixel backing surface with the same effective 640 CSS-pixel width as 200% browser zoom from a 1280 px desktop viewport. The suite asserts the 2.0 device scale and 640 px layout width, then checks all three routes for document overflow and exercises the mobile menu, all three Hero actions, FAQ disclosure, mobile article TOC, and hidden desktop rail. Headless Chrome ignores browser-UI `Ctrl++`, so this deterministic physical-scale/effective-layout method is used instead of claiming a keyboard zoom level that automation cannot observe.
- Intentional content-only divergence: Corsair Cove uses only verified local editorial data and official Corsair Cove media. Reference-site text, assets, newsletter/pricing/banner patterns, filters, bulk routes, and empty locale routes are intentionally absent. The interface palette and typographic hierarchy now follow the live reference rather than introducing an independent light/blue visual identity.

## External reference capture

The earlier 2026-08-24 Task 10 attempts at 390×844 failed first with `net::ERR_NETWORK_ACCESS_DENIED at https://grainrotwiki.wiki/` and then with `TimeoutError: Timeout 30000ms exceeded` while waiting for the page load event. During the final fix wave, the one permitted external retry used Playwright 1.62.1 with installed headless Chrome, a 768×1024 viewport, `waitUntil: 'domcontentloaded'`, and a 30-second timeout. It succeeded and wrote `tests/e2e/screenshots/reference-grainrot-768.png` at 768×11996. No second final-wave retry was made.

The live image confirms the relevant high-level patterns: category-led header navigation, a compact editorial hero with multiple direct actions and facts, dense Latest Updates and Featured Guides card groups, a five-step journey, topic-card exploration, structured game-reference sections, FAQ/closing actions, and a grouped sitemap footer. The local 768 px capture preserves those information-architecture patterns, tablet columns, section cadence, compact fact/table families, dark surface hierarchy, orange interaction system, and condensed heading rhythm with its much smaller verified corpus. It does not copy reference prose, assets, game data, branding, monetization patterns, or routes, and no pixel-parity claim is made.

## 768 px baseline artifacts

- Local: `tests/e2e/screenshots/home-768.png` — 768×9847; generated after fonts and all local images settled, then visually inspected side by side with the reference for the dark surface hierarchy, orange focus/action system, cream text, condensed headings, three Hero actions, Steam snapshot, two-column tablet card rhythm, table containment, and footer grouping.
- Live reference: `tests/e2e/screenshots/reference-grainrot-768.png` — 768×11996; captured once from the live reference as described above and used only for structural comparison.
