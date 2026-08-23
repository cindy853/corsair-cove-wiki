# Corsair Cove official media inventory

Collected on 2026-08-23 for visual review. These files come only from official storefront or publisher channels. They do not include media from competing wikis, guide sites, or OSRS.

## Recommended homepage assets

| Local file | Original size | Source | Recommended use | Delivery recommendation |
| --- | ---: | --- | --- | --- |
| `hero/steam-page-background.png` | 1438×810 PNG | [Official Steam store API / CDN](https://store.steampowered.com/app/1368140/) | Primary homepage Hero. It has a strong bay overview and no game UI. | Keep the lossless source; serve through `next/image` as responsive AVIF/WebP. Use `priority` only on the homepage. |
| `hero/official-youtube-trailer.jpg` | 1280×720 JPEG | [Hooded Horse official announcement trailer](https://www.youtube.com/watch?v=GsKcFE9oMFA) | Primary `VideoHero` poster. | Use as a 16:9 poster with an explicit play button; load the YouTube iframe only after interaction. |
| `hero/launch-trailer-steam.jpg` | 600×337 JPEG | [Official Steam Launch Trailer media](https://store.steampowered.com/app/1368140/) | Fallback trailer poster or Launch Trailer card. | Suitable for a card, not a full-width background. |
| `hero/gameplay-trailer-steam.jpg` | 600×337 JPEG | [Official Steam Gameplay Trailer media](https://store.steampowered.com/app/1368140/) | Secondary trailer or media card. | Suitable for a card, not a full-width background. |
| `logo/corsair-cove-wiki-mark.png` | 512×512 PNG | Existing approved Corsair Cove Wiki mark | Header, footer, favicon source, site identity. | Preserve the original artwork. Render at explicit dimensions. |

## Official Steam screenshots

All ten files are 1920×1080 JPEG images from the [official Corsair Cove Steam store](https://store.steampowered.com/app/1368140/).

| Local file | Visual subject | Recommended use |
| --- | --- | --- |
| `screenshots/steam-screenshot-01.jpg` | Vertical settlement, cliffs, waterfalls | Featured building or settlement card; strong editorial image. |
| `screenshots/steam-screenshot-02.jpg` | Ships and trade-pier UI | Ships/trading article only; avoid generic Hero because UI occupies the frame. |
| `screenshots/steam-screenshot-03.jpg` | Island defense and military UI | Systems article only; not suitable for Hero. |
| `screenshots/steam-screenshot-04.jpg` | Character and pig close-up | Light community or world-detail card. |
| `screenshots/steam-screenshot-05.jpg` | Ship entering a tropical bay | Exploration/maps card; strong turquoise water but visible UI. |
| `screenshots/steam-screenshot-06.jpg` | Dense coastal production network | Buildings/resources card; visible UI. |
| `screenshots/steam-screenshot-07.jpg` | Event choice over island view | Events article only; not suitable for Hero. |
| `screenshots/steam-screenshot-08.jpg` | Pirate captain and ship | Pirates/characters card; visible UI. |
| `screenshots/steam-screenshot-09.jpg` | Broad settlement with airship and waterfalls | Secondary promotional/settlement card; no intrusive UI and strong wide composition. |
| `screenshots/steam-screenshot-10.jpg` | Rocky vertical settlement | Building/verticality card; no intrusive UI and good editorial composition. |

## Other official store assets

| Local file | Original size | Purpose |
| --- | ---: | --- |
| `hero/steam-header.jpg` | 460×215 JPEG | Steam store capsule. Keep for provenance/reference; too small for the Hero. |

## Image component rules for implementation

- Use `next/image` for every locally hosted image.
- Supply intrinsic `width` and `height`, descriptive English `alt`, and responsive `sizes`.
- Use `priority` and `fetchPriority="high"` only for the homepage Hero image.
- Trailer posters and below-the-fold screenshots should remain lazy-loaded.
- The Hero image should use `fill`, `object-fit: cover`, and a stable parent aspect/height to prevent layout shift.
- Do not download or self-host the trailer MP4. Embed the official YouTube video after the user presses play.
- Preserve this inventory so each published image retains a traceable official source.
