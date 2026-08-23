# Corsair Cove Wiki — Grain Rot Structural Replica Design

**Status:** Proposed for final user review  
**Date:** 2026-08-23  
**Scope:** First release: `/`, `/wiki/`, `/guides/how-to-play/`  
**Reference UI:** `https://grainrotwiki.wiki/`

## 1. Objective and non-goals

The product is a fan-made Corsair Cove Wiki whose UI layout, page hierarchy, information density, module sequence, card taxonomy, content rhythm, and footer sitemap reproduce the experience of grainrotwiki.wiki. It is not a Corsair Cove marketing site, a generic landing page, or a newly designed wiki.

The implementation may replace only the game identity, logo, imagery, facts, taxonomy, and editorial MDX content. It must not copy Grain Rot prose, game data, images, trademarks, or game-specific concepts.

The first release must not introduce newsletter forms, pricing sections, promotional community banners, complex filtering, account features, comments, or other modules absent from the reference experience.

## 2. Structural replication contract

The following characteristics are treated as acceptance requirements rather than loose inspiration:

- The header uses a brand link, ordered first-level wiki categories, and a language control.
- The homepage hero retains the reference site's high information density: eyebrow, H1, explanatory copy, three task-oriented actions, release/review context, a compact fact strip, and official media.
- Homepage modules occur in the order defined in section 4.1.
- Distinct card families are retained for updates, featured guides, journey steps, category overviews, ranked/table previews, entity previews, and cross-category navigation.
- Category and article pages use anchor navigation and editorial hierarchy instead of app-style filtering.
- Article pages use breadcrumbs, taxonomy metadata, updated date, title, deck, featured media, generated table of contents, editorial body, adjacent navigation, related articles, and a route back to the collection.
- The footer remains a dense wiki sitemap with navigation counts, wiki description, category links, guide links, resources, community/external links, and legal links.

Where the reference and this specification differ, the explicit route and content requirements in this specification take precedence. Visual changes must not be invented merely to make the site look more maritime.

## 3. Information architecture

### 3.1 Primary taxonomy

The ordered primary navigation is:

1. Guides
2. Golden City
3. Population
4. Resources
5. Buildings
6. Trading
7. Exploration
8. Updates

The order must be consistent in the desktop header, mobile menu, `/wiki/`, cross-category navigation, and footer.

### 3.2 Initial routes

| Route | Page type | Purpose |
|---|---|---|
| `/` | Homepage | High-density overview and primary discovery surface |
| `/wiki/` | Wiki index | Aggregate taxonomy and article navigation using the reference category-page grammar |
| `/guides/how-to-play/` | Article | Canonical first guide and article-template validation route |

### 3.3 Future routes

| Pattern | Purpose |
|---|---|
| `/guides/[slug]/` | Additional editorial guides |
| `/wiki/[slug]/` | Category/topic hubs |
| `/zh/...` | Future Chinese equivalents |
| `/ja/...`, `/de/...`, `/fr/...` | Reserved future locales |

English is the default locale and has no URL prefix. No locale route may be generated until translated content exists. Locale availability is content-driven; the language switcher exposes only existing equivalents.

## 4. Page specifications

### 4.1 Homepage `/`

Required module order:

1. `SiteHeader`
2. `WikiHero`
3. `OfficialMedia`
4. `LatestUpdatesSection`
5. `FeaturedGuidesSection`
6. `JourneySection`
7. `CategoryExplorer`
8. `GameOverviewSection`
9. `GameFacts`
10. `BuildingsPreview`
11. `PopulationPreview`
12. `TradingPreview`
13. `ResourcesPreview`
14. `GoldenCityPreview`
15. `FAQSection`
16. `FinalCTA`
17. `SiteFooter`

`WikiHero` contains, in order: `Fan-Made Community Wiki`, an H1 identifying Corsair Cove Wiki, an original one-paragraph description, three internal actions, release/review context, three concise game facts, and an official-media label. The hero is an editorial information block with supporting media, not a full-screen promotional banner.

The three initial hero actions are:

- Start Beginner Guide → `/guides/how-to-play/`
- Explore Golden City → future Golden City hub or an in-page section until that hub exists
- Browse Buildings → future Buildings hub or an in-page section until that hub exists

The two unavailable future hubs must not produce broken links. Before those routes exist, the actions target stable homepage section anchors.

The journey sequence is fixed for the first release:

1. Beginner Guide
2. Grow Population
3. Build Production Chains
4. Unlock Trade and Resources
5. Reach the Golden City

Preview modules use verified Corsair Cove subjects. They preserve the reference module shape while replacing Grain Rot mechanics completely.

### 4.2 Wiki index `/wiki/`

The target site has category pages rather than a literal `/wiki/` aggregate. This route deliberately adapts the target's category-page structure into an aggregate without introducing a new visual language.

Required module order:

1. `SiteHeader`
2. `CategoryHero` with page label, H1, description, and three content counts
3. `PageAnchorNavigation`
4. `IntroductionSection`
5. `CategoryReferenceTable`
6. `CategoryCardGrid`
7. `FeaturedArticles`
8. `AllArticlesGrid`
9. `ExploreMoreCategories`
10. `BackHomeLink`
11. `SiteFooter`

The page uses static grouping and anchor navigation. It does not include search, faceted filters, tag multi-select, sorting controls, or infinite scrolling in the first release.

Cards are ordered editorially from the MDX/content manifest. Desktop uses three columns where the reference card family does; tablet uses two columns; mobile uses one column. This rule does not force tables, journey steps, or full-width editorial blocks into a three-column grid.

### 4.3 Article `/guides/how-to-play/`

Required content order:

1. `SiteHeader`
2. Breadcrumb: Home / Guides / How to Play
3. Taxonomy metadata and updated date
4. H1
5. Deck/description
6. Featured image
7. Mobile table of contents
8. MDX article body
9. Previous/next navigation when valid adjacent articles exist
10. Related articles
11. All Guides link
12. `SiteFooter`

Desktop uses a bounded reading column plus a 280–320 px right rail. The right rail contains a sticky generated table of contents and the collection return link. On narrow screens the rail disappears and the TOC becomes a disclosure immediately before the article body.

The TOC is generated from H2 headings and may nest H3 headings. It marks the active section, uses stable slugged IDs, and applies a scroll offset equal to the sticky header plus spacing. Tables remain within the article measure and become horizontally scrollable on narrow screens.

Related articles are resolved first from explicit frontmatter slugs, then filled from the same category by editorial order. The initial related set should draw from Beginner Tips, Increase Population, Get Drifters, Get Rope, and Golden City Guide as those articles become available. Unpublished routes must never render as links.

## 5. Component architecture

```text
RootLayout
├── LocaleProvider
├── SiteHeader
│   ├── Brand
│   ├── PrimaryWikiNav
│   ├── LocaleSwitcher
│   └── MobileNavigation
├── PageContent
└── SiteFooter
    ├── WikiNavigation
    ├── GameStatus
    ├── WikiDescription
    ├── CategoryLinks
    ├── GuideLinks
    ├── ResourceLinks
    ├── CommunityLinks
    └── LegalLinks

HomePage
├── WikiHero
│   ├── HeroCopy
│   ├── HeroActions
│   ├── ReleaseMeta
│   ├── StatStrip
│   └── HeroMedia
├── OfficialMedia
├── LatestUpdatesSection
│   └── UpdateArticleCard
├── FeaturedGuidesSection
│   └── FeaturedArticleCard
├── JourneySection
│   └── JourneyStepCard
├── CategoryExplorer
│   └── CategoryOverviewCard
├── GameOverviewSection
├── GameFacts
├── StructuredPreviewSection
│   ├── RankedRow
│   ├── DataTable
│   └── EntityPreviewCard
├── FAQSection
└── FinalCTA

WikiIndexPage
├── CategoryHero
├── PageAnchorNavigation
├── IntroductionSection
├── CategoryReferenceTable
├── CategoryCardGrid
├── FeaturedArticles
├── AllArticlesGrid
├── ExploreMoreCategories
└── BackHomeLink

ArticlePage
├── Breadcrumbs
└── ArticleLayout
    ├── ArticleMain
    │   ├── ArticleHeader
    │   ├── MobileTOC
    │   ├── MDXContent
    │   ├── ArticlePagination
    │   └── RelatedArticles
    └── ArticleSidebar
        ├── StickyTOC
        └── CollectionLink
```

Components are separated by semantic responsibility. Card variants share low-level primitives such as surface, media, badge, and link treatments, but do not collapse into one configuration-heavy universal card.

## 6. Design tokens

Tokens must be derived during implementation by inspecting the live reference at desktop, tablet, and mobile widths. The values below define the token system and initial constraints; visual comparison may tune numeric values without changing the system or inventing a new visual direction.

### 6.1 Color roles

```text
--color-page
--color-surface
--color-surface-raised
--color-border
--color-border-strong
--color-text
--color-text-muted
--color-heading
--color-accent
--color-accent-hover
--color-accent-contrast
--color-success
--color-warning
--color-tier-s / a / b / c / d
```

Colors reproduce the reference site's contrast hierarchy and restrained wiki surfaces. Corsair Cove imagery provides the game identity; the interface must not be recolored into an independently designed nautical theme. All normal text must meet WCAG 2.2 AA contrast.

### 6.2 Typography

```text
--font-sans: reference-matched UI/body stack with a system fallback
--font-display: reference-matched heading stack with a system fallback
--text-xs: metadata and badges
--text-sm: navigation and compact labels
--text-base: body
--text-lg: deck and lead copy
--text-xl through --text-5xl: section and page headings
--leading-tight: headings
--leading-normal: controls and cards
--leading-relaxed: editorial body
```

Heading scale is responsive and uses `clamp()` where needed. Article body text remains readable rather than inheriting oversized landing-page typography.

### 6.3 Spacing, radii, and layout

Use a 4 px base spacing system with named steps from 4 to 96 px. Required semantic tokens include:

```text
--space-section-mobile
--space-section-desktop
--space-card
--radius-control
--radius-card
--radius-media
--shadow-card
--container-wide
--container-content
--article-measure
--sidebar-width
--header-height
```

Initial constraints:

- Wide page container: approximately 1180–1280 px.
- Article prose measure: approximately 680–760 px.
- Sidebar: 280–320 px.
- Breakpoints are content-driven, with expected transitions near 640, 768, 1024, and 1280 px.
- Borders, shadows, corner radii, and hover motion must remain as restrained as the reference.

### 6.4 Interaction tokens

- All focusable controls have a visible `:focus-visible` ring.
- Hover and active states change color/border/elevation without moving layout.
- Motion duration remains short and respects `prefers-reduced-motion`.
- The sticky header, sticky TOC, mobile menu, FAQ disclosures, and mobile TOC are the only required first-release interactive patterns.

## 7. Content and MDX data model

### 7.1 Content organization

```text
content/
└── en/
    ├── guides/
    │   └── how-to-play.mdx
    ├── golden-city/
    ├── population/
    ├── resources/
    ├── buildings/
    ├── trading/
    ├── exploration/
    └── updates/
```

Empty locale route trees are not generated. Empty English category directories may be omitted until content exists.

### 7.2 Article frontmatter

```yaml
title: "Corsair Cove Beginner Guide: How to Play"
description: "Original one- or two-sentence deck."
slug: "how-to-play"
locale: "en"
category: "guides"
tags:
  - "beginner"
updatedAt: "2026-08-23"
publishedAt: "2026-08-23"
image: "/images/screenshots/steam-screenshot-01.jpg"
imageAlt: "Descriptive original alt text"
featured: true
draft: false
order: 10
related:
  - "guides/beginner-tips"
seo:
  title: "Optional title override"
  description: "Optional description override"
```

Required fields are `title`, `description`, `slug`, `locale`, `category`, `updatedAt`, `publishedAt`, `image`, `imageAlt`, `draft`, and `order`. `related`, `tags`, `featured`, and SEO overrides are optional. Frontmatter is schema-validated at build time; invalid category, locale, dates, duplicate canonical paths, missing media, and missing alt text fail the build.

### 7.3 Structured homepage data

Homepage facts, journey steps, taxonomy descriptions, FAQ entries, and preview rows should live in typed content/config modules or validated data files rather than inside presentational components. Article cards are derived from MDX metadata. No page should maintain a second manually duplicated article title or description.

### 7.4 MDX components

Allowed editorial components include:

- `Callout` with informational, tip, warning, and verified-note variants
- `DataTable`
- `Figure`
- `Steps`
- `FAQGroup`
- `RelatedLink`

MDX cannot execute arbitrary client-side code. Heading IDs and TOC data are generated deterministically during content compilation.

## 8. Routing and localization architecture

Use Next.js App Router with TypeScript. Public English pages remain unprefixed. Future translated routes use an explicit leading locale segment. Route resolution must distinguish reserved locale codes from ordinary slugs.

A locale registry contains metadata for `en`, `zh`, `ja`, `de`, and `fr`, but only `en` is enabled initially. A locale becomes enabled only when its required navigation strings and page content exist. The language switcher links to an exact translated equivalent when available; otherwise it does not display that locale for the current page.

Trailing-slash behavior must be consistent with the requested canonical URLs. Internal links use canonical paths and never rely on redirects for normal navigation.

Future category routes under `/wiki/[slug]/` use the same taxonomy keys as MDX frontmatter. Future guide detail routes under `/guides/[slug]/` read the `guides` collection. Unknown slugs return a real 404 and are excluded from sitemaps.

## 9. Image resource mapping

Only approved Corsair Cove assets are used. Existing local files map as follows:

| Asset | Initial use |
|---|---|
| `/images/hero/steam-page-background.png` | Homepage hero media/background crop |
| `/images/hero/official-youtube-trailer.jpg` | Primary official-media poster |
| `/images/hero/launch-trailer-steam.jpg` | Launch trailer/update card |
| `/images/hero/gameplay-trailer-steam.jpg` | Gameplay media card |
| `/images/logo/corsair-cove-wiki-mark.png` | Header and footer brand mark |
| `/images/screenshots/steam-screenshot-01.jpg` | Settlement/building feature |
| `/images/screenshots/steam-screenshot-02.jpg` | Trading or ship article |
| `/images/screenshots/steam-screenshot-03.jpg` | Defense/system article |
| `/images/screenshots/steam-screenshot-04.jpg` | Character/world-detail card |
| `/images/screenshots/steam-screenshot-05.jpg` | Exploration card |
| `/images/screenshots/steam-screenshot-06.jpg` | Buildings/resources card |
| `/images/screenshots/steam-screenshot-07.jpg` | Events article |
| `/images/screenshots/steam-screenshot-08.jpg` | Pirate/character article |
| `/images/screenshots/steam-screenshot-09.jpg` | Broad settlement/game overview |
| `/images/screenshots/steam-screenshot-10.jpg` | Vertical-building feature |

All local raster images use `next/image`, intrinsic dimensions, responsive `sizes`, and original descriptive alt text. Only the above-the-fold homepage hero uses priority/high fetch priority. Trailer iframes load only after user interaction. No Grain Rot or competing-wiki media may enter the repository.

## 10. SEO strategy

### 10.1 Metadata and canonical URLs

- Generate route-specific title, description, canonical URL, Open Graph data, and social image metadata.
- Use `/` as the English homepage canonical, `/wiki/` for the aggregate, and `/guides/how-to-play/` for the initial article.
- Draft and nonexistent translated pages emit no route, alternate, or sitemap entry.
- Add `hreflang` alternates only when a real translated equivalent exists; include `x-default` pointing to the unprefixed English route when translations exist.

### 10.2 Structured data

- Site shell: `WebSite` and `Organization`/publisher identity appropriate to a fan wiki.
- Article pages: `Article` or `TechArticle`, `BreadcrumbList`, and `ImageObject` where valid.
- FAQ structured data is emitted only for visible FAQ content and only where current search-engine policies permit it.
- Do not invent ratings, prices, release dates, authors, review scores, or game facts for structured data.

### 10.3 Crawl surfaces

- Generate `sitemap.xml` from published English routes and later from published translations.
- Provide `robots.txt` referencing the sitemap.
- Ensure navigation and article cards are server-rendered links.
- 404 pages and drafts are not indexed.
- Pagination, if introduced later, requires stable canonical behavior; it is outside the first release.

### 10.4 Content quality

Titles and descriptions are original and written for user intent, not copied or mechanically substituted from Grain Rot. Keyword coverage is organized by the approved taxonomy. Facts must be sourced from official Corsair Cove material or explicitly qualified editorial research. Pages avoid keyword stuffing and do not create empty programmatic locale/category pages.

## 11. Data flow and rendering

At build time, the content layer validates MDX frontmatter, builds canonical paths, extracts headings, resolves images, and constructs taxonomy/article indexes. Server components render pages and metadata from this index. Client components are limited to the mobile navigation, locale control where necessary, FAQ disclosure behavior, mobile TOC disclosure, active-section highlighting, and deferred trailer loading.

The homepage consumes typed editorial configuration plus published MDX metadata. `/wiki/` consumes the taxonomy registry and published article index. Article pages consume one validated MDX entry, its generated heading tree, adjacent items, and resolved related items. Missing related entries are ignored safely; missing required article data fails validation.

## 12. Accessibility and responsive behavior

- Use one H1 per page and a logical heading hierarchy.
- Header and mobile navigation are keyboard operable; the mobile menu manages focus and Escape.
- Breadcrumbs use a labeled navigation landmark.
- Images have meaningful alt text or empty alt text only when decorative.
- Tables use semantic headers and a labeled overflow wrapper on narrow screens.
- FAQ and mobile TOC disclosures use native or equivalent accessible semantics.
- Sticky elements must not obscure focused content or anchor targets.
- Cards do not contain conflicting nested interactive elements.
- Layout must remain functional at 320 px width and at 200% browser zoom.

## 13. Error and empty states

- Unknown category or article slugs return a 404.
- Draft content is invisible outside the content validation/development workflow.
- A section with no published items is omitted rather than rendered as an empty promotional shell.
- A missing optional related article is skipped; a missing required image or invalid canonical path fails the build.
- If external trailer media is unavailable, the local poster and external-link fallback remain usable.
- The footer `GameStatus` block replaces the reference's codes block without suggesting Corsair Cove has an unsupported redemption-code system.

## 14. Verification and acceptance criteria

Implementation is acceptable only when:

1. The three initial routes render and use the shared header/footer.
2. Homepage modules appear in the exact order in section 4.1.
3. Primary taxonomy order is consistent across all navigation surfaces.
4. `/wiki/` uses the reference category-page content rhythm and contains no complex filter UI.
5. The article has breadcrumb, metadata, generated responsive TOC, MDX body, and related navigation.
6. English URLs are unprefixed and no empty `/zh/`, `/ja/`, `/de/`, or `/fr/` page is generated.
7. All game copy, facts, and images are Corsair Cove-specific and no Grain Rot content asset is shipped.
8. Responsive visual comparison is performed against the reference at representative desktop, tablet, and mobile widths.
9. Keyboard navigation, heading hierarchy, focus visibility, image alt text, table overflow, and reduced motion are verified.
10. Production build, type checking, linting, content-schema validation, route tests, and critical component/page tests pass.
11. Metadata, canonical URLs, sitemap, robots rules, and only-valid-locale alternates are verified from production output.
12. The result reads visually as “Corsair Cove Wiki version of grainrotwiki.wiki,” not as a standalone Corsair Cove promotional site.

## 15. Implementation boundary

This document approves design scope only. It does not authorize implementation. After user approval of this written specification, the next action is to use the Superpowers writing-plans workflow to produce an implementation plan. Coding begins only after that plan is reviewed under the subsequent workflow.
