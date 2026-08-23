# Corsair Cove Wiki Homepage Design

Date: 2026-08-23
Status: Ready for user review
Scope: Homepage implementation phase only

## Objective

Build the first production-ready page of Corsair Cove Wiki with Next.js App Router, TypeScript, Tailwind CSS, and local official media. The homepage must preserve the approved Grain Rot reference hierarchy while using the Corsair Cove Wiki identity, facts, and official media.

This phase implements `/` and its shared layout components. It does not implement `/wiki/`, `/guides/`, dynamic article routes, the MDX pipeline, or bulk article content.

## Approved Visual Baseline

The implementation follows the approved v4 media preview:

- Dense desktop header with the approved Wiki logo, Home, Wiki, Guides, Maps, Items, Resources, Community, Search, Language, and Play Game.
- Immersive, full-width Hero using a game-world image, dark readability gradients, left-aligned copy and calls to action, and a right-aligned official Trailer card.
- A game information strip crossing the lower boundary of the Hero.
- Deep Navy, Ocean Teal, Sand Gold, and Warm White theme tokens derived from the approved logo.
- Reference-site proportions and hierarchy are retained. Corsair Cove branding, copy, media, and facts replace all reference-site identity and content.

## Media

### Hero

Source file: `public/images/hero/steam-page-background.png`

- Render with `next/image` using `fill` and `object-fit: cover`.
- Use a controlled desktop Hero height matching the approved v4 proportions, with responsive minimum heights on narrow screens.
- Apply an explicit `object-position` tuned to preserve the cove, the central settlement, and the principal characters.
- Add independent horizontal and vertical dark gradient overlays. The overlays must keep the left text legible without flattening the image on the right.
- Mark this image as the single above-the-fold priority image and provide responsive `sizes`.

### Trailer

Poster file: `public/images/hero/official-youtube-trailer.jpg`

Official URL: `https://www.youtube.com/watch?v=GsKcFE9oMFA`

- `TrailerCard` uses `next/image`, a semantic play button, a 16:9 aspect ratio, and the official poster.
- Clicking opens the official YouTube trailer in a new tab with safe external-link attributes.
- No MP4 or video stream is downloaded or self-hosted.
- The initial homepage does not load a YouTube iframe, avoiding third-party script and cookie cost before interaction.

### Logo

Source directory: `public/images/logo/`

- Use the approved existing mark in the Header and site identity.
- Reuse the approved favicon suite already in `public/`.
- Do not regenerate or alter the logo artwork.

## Theme System

Expose semantic CSS variables and matching Tailwind tokens:

- `--color-primary`: Deep Navy
- `--color-secondary`: Ocean Teal
- `--color-accent`: Sand Gold
- `--color-background`: Warm White
- Supporting tokens for text, muted text, borders, surfaces, overlays, focus rings, and interactive states

Components consume semantic tokens rather than hard-coded one-off colors. Header, cards, buttons, badges, focus states, and overlays share the same token set.

## Component Architecture

```text
components/
├── layout/
│   ├── Header.tsx
│   └── Footer.tsx
├── home/
│   ├── Hero.tsx
│   ├── TrailerCard.tsx
│   ├── GameStats.tsx
│   └── GuideCards.tsx
├── wiki/
└── article/
```

Responsibilities:

- `Header`: brand, desktop navigation, Search control, language indicator, Play Game external CTA, and responsive mobile navigation.
- `Footer`: shared site identity and restrained navigation groups consistent with the reference hierarchy.
- `Hero`: composes the background image, overlays, copy, primary and secondary calls to action, `TrailerCard`, and `GameStats`.
- `TrailerCard`: official thumbnail, accessible play control, caption, and safe external YouTube link.
- `GameStats`: structured facts for Release Date, Developer, Publisher, Platforms, and Genre.
- `GuideCards`: the first numbered route section below the Hero, using only approved route labels and available starter destinations.

Components remain server components unless interaction requires a small client boundary. If the mobile menu needs state, only the interactive navigation control becomes a client component.

## Homepage Composition

`app/page.tsx` composes:

1. `Header`
2. `main`
   - `Hero`
     - Hero image and gradient layers
     - Heading, description, and two calls to action
     - `TrailerCard`
     - `GameStats`
   - `GuideCards`
3. `Footer`

The information strip overlaps the bottom of the Hero on desktop. It becomes a stable grid below the visual content on smaller screens to prevent collisions and horizontal overflow.

## Content and Data

Homepage navigation, game facts, CTA labels, and initial guide-card definitions live in typed configuration rather than being duplicated across JSX.

Only verified facts are displayed:

- Release date: July 31, 2026
- Developer: Limbic Entertainment
- Publisher: Hooded Horse
- Platform: Windows PC
- Genre: Strategy / Simulation

The page links to available or planned first-party Wiki routes. Unimplemented destinations must not pretend that a completed article exists. They may be presented as disabled or Coming Soon entries, while implemented starter links remain navigable.

## Image and Performance Rules

- All local raster media uses `next/image`.
- Every image has intrinsic dimensions or a dimensionally stable `fill` container.
- Every content image has descriptive English alt text; decorative layers use empty alt text.
- Only the Hero receives priority loading.
- Trailer and below-the-fold card images remain lazy-loaded.
- Responsive `sizes` prevent oversized image downloads.
- Stable aspect ratios and reserved component heights prevent cumulative layout shift.
- The Hero image remains local so Vercel's Next.js image optimizer can generate modern formats.

## SEO and Accessibility

- Root metadata includes an English title, description, canonical URL, Open Graph fields, and the approved site image strategy.
- The page uses one `h1`: `Corsair Cove Wiki`.
- Navigation, primary content, and footer use semantic landmarks.
- Buttons and links have visible keyboard focus states and adequate color contrast over image overlays.
- The trailer link names its destination and indicates that it opens externally.
- Mobile navigation is keyboard-operable and does not trap focus.

## Error and Fallback Behavior

- If the Hero image cannot load, its parent retains the Deep Navy surface and all text remains readable.
- If the trailer thumbnail cannot load, the card retains its aspect ratio, title, and play link.
- External destinations use normal links so they remain functional without JavaScript.
- Missing optional guide entries do not break the homepage; unavailable items render as Coming Soon rather than broken links.

## Rendering and Deployment

- Next.js App Router on Vercel.
- Homepage is statically generated.
- Do not use `output: export`.
- The structure remains compatible with later ISR, locale routing, MDX indexing, sitemap generation, and dynamic article routes.
- English is the only generated language in this phase and uses the unprefixed `/` route.

## Verification

Before presenting the implementation:

- Run lint and TypeScript checks.
- Run the production build.
- Verify `/` at desktop and mobile viewport widths.
- Confirm no horizontal overflow and no content collision around the overlapping stats strip.
- Confirm the Hero subject remains visible at representative wide and narrow aspect ratios.
- Confirm the trailer link opens the official YouTube URL.
- Confirm local images render through Next.js Image with stable dimensions.
- Confirm the homepage has one `h1`, expected metadata, keyboard focus visibility, and meaningful alt text.
- Provide the user with the file-change list, component tree, and local preview before implementing Wiki or article pages.

## Out of Scope

- Wiki list page implementation
- Guide list page implementation
- Dynamic Wiki or Guide article routes
- MDX parsing and content indexing
- Multilingual routes or translated content
- Bulk article generation
- Headless CMS, Contentlayer, or Velite
- Downloaded or self-hosted video
