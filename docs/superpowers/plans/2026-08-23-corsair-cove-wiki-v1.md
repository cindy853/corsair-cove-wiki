# Corsair Cove Wiki V1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first structurally replicated Corsair Cove Wiki experience at `/`, `/wiki/`, and `/guides/how-to-play/` without adding unapproved pages or features.

**Architecture:** A Next.js App Router application renders three English server-rendered routes from a validated MDX content index. Shared semantic components reproduce grainrotwiki.wiki's header, information density, module ordering, card families, article rail, and footer sitemap. Locale resolution is content-driven so future prefixed locales can be enabled without generating empty routes.

**Tech Stack:** Next.js, React, TypeScript, App Router, MDX, Zod, next/image, Vitest, Testing Library, Playwright, axe-core.

**Spec:** `docs/superpowers/specs/2026-08-23-corsair-cove-grainrot-structural-replica-design.md`

## Global Constraints

- Implement only `/`, `/wiki/`, and `/guides/how-to-play/` in V1.
- English is unprefixed; `zh`, `ja`, `de`, and `fr` remain registered but disabled and produce no empty pages.
- Preserve header navigation logic, hero density, module order, card taxonomy, content rhythm, article layout, and footer sitemap from the approved structural-replication design.
- Do not add newsletter, pricing, promotional community banners, complex filters, accounts, comments, or unrelated marketing modules.
- Replace only game identity, logo, images, facts, taxonomy, and original MDX copy; ship no Grain Rot prose, data, images, trademarks, or mechanics.
- Primary taxonomy order is Guides, Golden City, Population, Resources, Buildings, Trading, Exploration, Updates everywhere.
- Use only verified Corsair Cove facts and approved local images; omit unverified facts rather than inventing them.
- Every implementation task follows red-green-refactor, focused verification, and a reviewable commit.
- The approved design specification controls all visual and architectural choices; this plan does not authorize redesign.

---

## File Creation and Modification Map

### Project and quality configuration

- Create `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `next-env.d.ts`, `eslint.config.mjs`.
- Create `vitest.config.ts`, `vitest.setup.ts`, `playwright.config.ts`, `src/test/render.tsx`.
- Create `src/app/layout.tsx`, `src/app/globals.css`, `src/app/not-found.tsx`.

### Content, MDX, and localization

- Create `src/content/schema.ts`, `categories.ts`, `locales.ts`, `load-content.ts`, `heading-tree.ts`, `home.ts`.
- Create `src/i18n/navigation.ts`.
- Create `content/en/guides/how-to-play.mdx`.
- Create tests under `src/content/*.test.ts` and `src/i18n/navigation.test.ts`.

### Shared site and UI

- Create `src/components/site/site-header.tsx`, `mobile-navigation.tsx`, `locale-switcher.tsx`, `site-footer.tsx`.
- Create `src/components/ui/button-link.tsx`, `badge.tsx`, `article-card.tsx`, `category-card.tsx`, `data-table.tsx`, `faq-group.tsx`, `media-figure.tsx`.
- Create component tests under `src/components/**/*.test.tsx`.

### Homepage

- Create/modify `src/app/page.tsx`.
- Create `src/components/home/wiki-hero.tsx`, `official-media.tsx`, `article-sections.tsx`, `journey-section.tsx`, `category-explorer.tsx`, `game-overview.tsx`, `structured-preview.tsx`, `final-cta.tsx`.
- Create `src/app/home-page.test.tsx`.

### Wiki aggregate

- Create `src/app/wiki/page.tsx`.
- Create `src/components/wiki/category-hero.tsx`, `page-anchor-navigation.tsx`, `category-reference-table.tsx`, `article-collections.tsx`.
- Create `src/app/wiki/wiki-page.test.tsx`.

### Article

- Create `src/app/guides/how-to-play/page.tsx`.
- Create `src/components/article/breadcrumbs.tsx`, `article-header.tsx`, `article-layout.tsx`, `table-of-contents.tsx`, `article-navigation.tsx`, `related-articles.tsx`.
- Create `src/components/mdx/mdx-components.tsx`.
- Create `src/app/guides/how-to-play/article-page.test.tsx`.

### SEO and acceptance

- Create `src/seo/metadata.ts`, `structured-data.tsx`, `seo.test.ts`.
- Create `src/app/robots.ts`, `sitemap.ts`.
- Create `tests/e2e/routes.spec.ts`, `responsive.spec.ts`, `accessibility.spec.ts`, `visual-baseline-notes.md`.

---

### Task 1: Bootstrap the strict Next.js and testing foundation

**Files:**
- Create: project/configuration files and root app files listed above
- Test: `src/app/root-layout.test.tsx`

**Interfaces:**
- Produces scripts: `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:watch`, `test:e2e`.
- Produces `renderWithApp(ui: ReactElement): RenderResult`.

- [ ] **Step 1: Initialize version control at execution time**

Run:

```powershell
git init
git branch -M main
```

Expected: `git status --short` succeeds. If the workspace becomes a repository before execution, preserve its existing history instead.

- [ ] **Step 2: Create package and tool configuration**

Use exact scripts:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test"
  }
}
```

Install current stable mutually compatible releases of Next.js, React, React DOM, MDX packages, Zod, gray-matter, Vitest, jsdom, Testing Library, Playwright, axe-core, ESLint, TypeScript, and type packages. Save exact resolved versions in `package-lock.json`; use no canary package.

- [ ] **Step 3: Write the failing root-layout test**

```tsx
it('declares English and exposes the content landmark', () => {
  render(<RootLayout><main id="main-content" /></RootLayout>)
  expect(document.documentElement.lang).toBe('en')
  expect(document.querySelector('#main-content')).toBeInTheDocument()
})
```

- [ ] **Step 4: Run it and verify failure**

Run: `npm test -- src/app/root-layout.test.tsx`

Expected: FAIL because the root layout/test environment is absent.

- [ ] **Step 5: Implement the minimal foundation**

Configure strict TypeScript, `@/*` → `src/*`, MDX page support, trailing slashes, jsdom and jest-dom. Implement a root layout with `lang="en"`, a skip link targeting `#main-content`, global CSS import, and children.

- [ ] **Step 6: Verify**

Run:

```powershell
npm test -- src/app/root-layout.test.tsx
npm run typecheck
npm run lint
```

Expected: all exit 0.

- [ ] **Step 7: Commit**

```powershell
git add package.json package-lock.json next.config.ts tsconfig.json next-env.d.ts eslint.config.mjs vitest.config.ts vitest.setup.ts playwright.config.ts src/test src/app
git commit -m "chore: bootstrap Corsair Cove wiki"
```

### Task 2: Establish reference-constrained design tokens and UI primitives

**Files:**
- Modify: `src/app/globals.css`
- Create: shared UI files
- Test: `src/components/ui/ui-primitives.test.tsx`

**Interfaces:**
- Produces `ButtonLink`, `Badge`, `DataTable<T>`, `FAQGroup`, `MediaFigure`.
- `MediaFigure` accepts `{ src, alt, width, height, priority?, sizes?, caption? }`.

- [ ] **Step 1: Write failing semantic tests**

```tsx
it('renders an accessible captioned table', () => {
  render(<DataTable caption="Building priorities" columns={columns} rows={rows} />)
  expect(screen.getByRole('table', { name: 'Building priorities' })).toBeVisible()
  expect(screen.getAllByRole('columnheader')).toHaveLength(columns.length)
})

it('renders keyboard-operable FAQ disclosures', async () => {
  render(<FAQGroup items={[{ question: 'How do I start?', answer: 'Build a cove.' }]} />)
  await userEvent.click(screen.getByText('How do I start?'))
  expect(screen.getByText('Build a cove.')).toBeVisible()
})
```

- [ ] **Step 2: Verify failure**

Run: `npm test -- src/components/ui/ui-primitives.test.tsx`

Expected: FAIL with unresolved imports.

- [ ] **Step 3: Implement design tokens**

Add the complete approved role system: page/surface/border/text/accent/tier colors, typography scale, 4 px spacing scale, wide/content containers, 680–760 px article measure, 280–320 px rail, header height, restrained radii/shadows, focus ring, reduced motion, and content-driven breakpoints near 640/768/1024/1280 px. Keep the palette reference-led; add no nautical gradients or decorative motifs.

- [ ] **Step 4: Implement semantic primitives**

Use `next/link` for internal links, native accessible disclosure semantics, semantic table elements, and `next/image` with required alt/dimensions. Avoid client components unless interaction requires them.

- [ ] **Step 5: Verify and commit**

Run `npm test -- src/components/ui/ui-primitives.test.tsx && npm run typecheck && npm run lint`.

Commit:

```powershell
git add src/app/globals.css src/components/ui
git commit -m "feat: add reference-constrained UI primitives"
```

### Task 3: Implement the validated MDX content system

**Files:**
- Create: `src/content/schema.ts`, `categories.ts`, `load-content.ts`, `heading-tree.ts`
- Create: `content/en/guides/how-to-play.mdx`
- Test: `src/content/load-content.test.ts`, `heading-tree.test.ts`
- Modify: `next.config.ts`

**Interfaces:**
- Produces `ArticleFrontmatter`, `ArticleRecord`, `CategoryKey`, `HeadingNode`.
- Produces `getPublishedArticles(locale): Promise<ArticleRecord[]>`.
- Produces `getArticle(locale, category, slug): Promise<ArticleRecord | null>`.
- Produces `getRelatedArticles(article, limit): Promise<ArticleRecord[]>`.
- Produces `buildHeadingTree(headings): HeadingNode[]`.

- [ ] **Step 1: Write failing schema/index tests**

```ts
expect(() => articleFrontmatterSchema.parse({ ...validArticle, category: 'combat' })).toThrow()
expect(() => articleFrontmatterSchema.parse({ ...validArticle, imageAlt: '' })).toThrow()

const records = await getPublishedArticles('en')
expect(records.map(record => record.path)).toEqual(['/guides/how-to-play/'])
```

- [ ] **Step 2: Write the failing heading test**

```ts
expect(buildHeadingTree([
  { depth: 2, id: 'start', text: 'Start' },
  { depth: 3, id: 'controls', text: 'Controls' }
])).toEqual([
  { id: 'start', text: 'Start', children: [
    { id: 'controls', text: 'Controls', children: [] }
  ] }
])
```

- [ ] **Step 3: Verify failures**

Run: `npm test -- src/content`

Expected: FAIL because the modules are absent.

- [ ] **Step 4: Implement schemas and taxonomy**

Model every field in spec section 7.2. Encode the eight approved categories in order. Reject invalid locale/category/date/slug, duplicate canonical paths, drafts in published indexes, missing images, and empty alt text.

- [ ] **Step 5: Implement loading and headings**

Parse frontmatter, compile server-rendered MDX, build trailing-slash canonical paths, extract deterministic H2/H3 headings, order editorially, and resolve explicit related slugs before same-category fallback. Skip missing optional related slugs; throw on invalid required data.

- [ ] **Step 6: Add one original article only**

Write `how-to-play.mdx` using verified beginner subjects: settlement loop, population/drifters, fetchers, production/buildings, resources/trading, exploration, and Golden City preparation. Include H2/H3 headings, one table, one tip callout, and visible FAQ content. Omit uncertain mechanics.

- [ ] **Step 7: Verify and commit**

Run `npm test -- src/content && npm run typecheck`.

Commit:

```powershell
git add next.config.ts src/content content/en/guides/how-to-play.mdx
git commit -m "feat: add validated MDX content system"
```

### Task 4: Add content-driven locale architecture without empty routes

**Files:**
- Create: `src/content/locales.ts`, `src/i18n/navigation.ts`
- Test: `src/i18n/navigation.test.ts`

**Interfaces:**
- Produces `RegisteredLocale = 'en' | 'zh' | 'ja' | 'de' | 'fr'`.
- Produces V1 `EnabledLocale = 'en'`.
- Produces `localizePath(path, locale)` and `getAvailableTranslations(article)`.

- [ ] **Step 1: Write failing locale tests**

```ts
expect(localizePath('/guides/how-to-play/', 'en')).toBe('/guides/how-to-play/')
expect(getAvailableTranslations(howToPlayArticle)).toEqual([])
```

- [ ] **Step 2: Verify failure**

Run: `npm test -- src/i18n/navigation.test.ts`.

- [ ] **Step 3: Implement registry and availability rules**

Register all five locale metadata records but enable only English. Build prefixed paths only for enabled non-English locales with matching content. Create no `[locale]` page route in V1.

- [ ] **Step 4: Verify and commit**

Run `npm test -- src/i18n/navigation.test.ts`.

Commit:

```powershell
git add src/content/locales.ts src/i18n
git commit -m "feat: add content-driven locale registry"
```

### Task 5: Build shared header, navigation, cards, and sitemap footer

**Files:**
- Create: site components and `article-card.tsx`, `category-card.tsx`
- Modify: `src/app/layout.tsx`
- Test: `src/components/site/site-shell.test.tsx`

**Interfaces:**
- Consumes ordered categories, available translations, and published counts.
- Produces `SiteHeader`, `SiteFooter`, `ArticleCard`, `CategoryCard`.
- `ArticleCard` accepts `variant: 'update' | 'featured' | 'standard'`.

- [ ] **Step 1: Write failing shell tests**

```tsx
expect(primaryCategoryNames()).toEqual([
  'Guides', 'Golden City', 'Population', 'Resources',
  'Buildings', 'Trading', 'Exploration', 'Updates'
])
expect(screen.getByRole('heading', { name: 'Wiki Navigation' })).toBeVisible()
expect(screen.getByRole('heading', { name: 'Game Status' })).toBeVisible()
expect(screen.queryByText(/active codes/i)).not.toBeInTheDocument()
```

- [ ] **Step 2: Verify failure**

Run: `npm test -- src/components/site/site-shell.test.tsx`.

- [ ] **Step 3: Implement header and mobile navigation**

Render brand, ordered categories, and available-locale control in one desktop row. Mobile navigation exposes the same order, closes on Escape, restores focus, and adds no unapproved links. Until category routes exist, category links use stable homepage anchors.

- [ ] **Step 4: Implement footer**

Create Wiki Navigation, Game Status, wiki description, Game Categories, Guides, Resources, Community, and legal groups. Display only real counts. Use a verified version if available; otherwise show a content-review date.

- [ ] **Step 5: Implement card families**

Keep update, featured, standard article cards and category overview cards structurally distinct. Share only low-level primitives.

- [ ] **Step 6: Attach shell, verify, and commit**

Run `npm test -- src/components/site/site-shell.test.tsx && npm run typecheck && npm run lint`.

Commit:

```powershell
git add src/app/layout.tsx src/components/site src/components/ui/article-card.tsx src/components/ui/category-card.tsx
git commit -m "feat: add wiki navigation shell"
```

### Task 6: Implement homepage data, images, and exact module order

**Files:**
- Create: `src/content/home.ts`, all `src/components/home/*`
- Modify: `src/app/page.tsx`
- Test: `src/app/home-page.test.tsx`

**Interfaces:**
- Consumes typed homepage configuration, categories, published articles, approved images.
- Produces complete `/` server component.

- [ ] **Step 1: Write the failing order test**

```tsx
expect(screen.getAllByTestId('home-module').map(node => node.dataset.module)).toEqual([
  'hero', 'official-media', 'latest-updates', 'featured-guides', 'journey',
  'category-explorer', 'game-overview', 'game-facts', 'buildings',
  'population', 'trading', 'resources', 'golden-city', 'faq', 'final-cta'
])
```

- [ ] **Step 2: Write the failing hero-density test**

Assert eyebrow, one H1, original deck, exactly three task actions, verified release/review context when available, three concise facts, and the official-media label.

- [ ] **Step 3: Verify failures**

Run: `npm test -- src/app/home-page.test.tsx`.

- [ ] **Step 4: Implement typed homepage data**

Encode the approved five journey steps, eight categories, verified facts, FAQs, and preview rows. Do not create articles for unpublished routes; use stable homepage anchors for unavailable hubs.

- [ ] **Step 5: Implement modules in exact order**

Compose the reference-style dense hero, official media, updates, featured guides, numbered journey, category cards, game explanation/facts, five structured previews, FAQ, and final CTA. Add no marketing modules.

- [ ] **Step 6: Connect approved imagery**

Use `/images/hero/steam-page-background.png` for the hero with priority. Use `official-youtube-trailer.jpg` for official media and screenshots 01/06/09/10 for settlement/buildings, 02 for trading, 05 for exploration, and relevant approved mappings elsewhere. All below-fold media is lazy; trailer iframe loads only after interaction.

- [ ] **Step 7: Verify and commit**

Run `npm test -- src/app/home-page.test.tsx && npm run typecheck && npm run lint`.

Commit:

```powershell
git add src/app/page.tsx src/app/home-page.test.tsx src/components/home src/content/home.ts
git commit -m "feat: build structural replica homepage"
```

### Task 7: Implement `/wiki/` as the approved aggregate adaptation

**Files:**
- Create: wiki route, components, and test listed in the file map

**Interfaces:**
- Consumes ordered taxonomy and published English summaries.
- Produces complete `/wiki/` server component.

- [ ] **Step 1: Write the failing structure test**

```tsx
expect(screen.getAllByTestId('wiki-module').map(node => node.dataset.module)).toEqual([
  'category-hero', 'page-anchors', 'introduction', 'category-reference',
  'categories', 'featured-articles', 'all-articles', 'explore-more', 'back-home'
])
```

- [ ] **Step 2: Write the failing no-filter test**

```tsx
expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
expect(screen.queryByText(/sort by/i)).not.toBeInTheDocument()
```

- [ ] **Step 3: Verify failures**

Run: `npm test -- src/app/wiki/wiki-page.test.tsx`.

- [ ] **Step 4: Implement the aggregate**

Render derived counts, static anchors, original introduction, category reference table, ordered category cards, published featured/all articles, cross-category entries, and back-home link. With one V1 article, omit empty or duplicate article groups as required by the spec's empty-state rule, while preserving rhythm with category content.

- [ ] **Step 5: Verify and commit**

Run `npm test -- src/app/wiki/wiki-page.test.tsx && npm run typecheck`. Confirm every link resolves to an existing route or anchor.

Commit:

```powershell
git add src/app/wiki src/components/wiki
git commit -m "feat: add wiki aggregate page"
```

### Task 8: Implement the MDX article and responsive TOC

**Files:**
- Create: article route/components/MDX component map and test listed above

**Interfaces:**
- Consumes content lookup, related resolution, heading tree, MDX map.
- Produces complete `/guides/how-to-play/` route.

- [ ] **Step 1: Write failing hierarchy tests**

```tsx
expect(screen.getByRole('navigation', { name: 'Breadcrumb' }))
  .toHaveTextContent('HomeGuidesHow to Play')
expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
expect(screen.getByText(/Updated:/)).toBeVisible()
expect(screen.getByRole('img', { name: /Corsair Cove/i })).toBeVisible()
```

- [ ] **Step 2: Write failing TOC/related tests**

Assert H2 items appear in desktop and mobile TOCs, H3 items nest, anchors match MDX IDs, unpublished routes are absent, and All Guides resolves to `/wiki/`.

- [ ] **Step 3: Verify failures**

Run: `npm test -- src/app/guides/how-to-play/article-page.test.tsx`.

- [ ] **Step 4: Implement article rendering**

Render breadcrumb, taxonomy metadata, date, H1, deck, image, compiled MDX and approved MDX components. Use semantic prose and responsive table overflow.

- [ ] **Step 5: Implement TOC and rail**

Render a 280–320 px sticky desktop rail and narrow-screen disclosure. Use IntersectionObserver only for active state; retain anchor navigation without JavaScript and apply header-aware scroll margin.

- [ ] **Step 6: Implement adjacent/related navigation**

Render previous/next only for real adjacent records. Resolve explicit related entries before same-category fallback and never render missing routes. Use `/wiki/` as the V1 collection link.

- [ ] **Step 7: Verify and commit**

Run `npm test -- src/app/guides/how-to-play/article-page.test.tsx && npm run typecheck && npm run lint`.

Commit:

```powershell
git add src/app/guides src/components/article src/components/mdx
git commit -m "feat: add MDX guide article experience"
```

### Task 9: Implement SEO, structured data, sitemap, and robots

**Files:**
- Create: SEO files listed above
- Modify: layout and three page files
- Test: `src/seo/seo.test.ts`

**Interfaces:**
- Produces `buildPageMetadata(input): Metadata`.
- Produces WebSite, Article, and Breadcrumb JSON-LD components.
- Produces published-route-only `sitemap()` and `robots()`.

- [ ] **Step 1: Write failing metadata and sitemap tests**

```ts
const metadata = buildPageMetadata(articleSeoInput)
expect(metadata.alternates?.canonical).toBe('/guides/how-to-play/')
expect(metadata.alternates?.languages).toBeUndefined()

expect((await sitemap()).map(item => new URL(item.url).pathname)).toEqual([
  '/', '/wiki/', '/guides/how-to-play/'
])
```

- [ ] **Step 2: Verify failures**

Run: `npm test -- src/seo/seo.test.ts`.

- [ ] **Step 3: Implement route metadata**

Generate original titles/descriptions, canonical URLs, Open Graph, and social images. Add hreflang only for real translated records. Read the production origin from one validated environment variable with a documented local fallback.

- [ ] **Step 4: Implement safe structured data**

Add WebSite identity at root and Article plus BreadcrumbList on the guide. Emit only visible verified values; do not invent ratings, price, release, author, or FAQ data.

- [ ] **Step 5: Implement crawl surfaces**

Generate exactly the three V1 content routes. Reference the sitemap from robots. Exclude drafts, unknown routes, and disabled locales.

- [ ] **Step 6: Verify and commit**

Run `npm test -- src/seo/seo.test.ts && npm run typecheck && npm run build`.

Commit:

```powershell
git add src/seo src/app/robots.ts src/app/sitemap.ts src/app/layout.tsx src/app/page.tsx src/app/wiki/page.tsx src/app/guides/how-to-play/page.tsx
git commit -m "feat: add wiki SEO and crawl surfaces"
```

### Task 10: Perform route, responsive, accessibility, and visual acceptance

**Files:**
- Create: all `tests/e2e/*` files listed above
- Modify: only CSS/components identified by objective failures

**Interfaces:**
- Consumes the completed application.
- Produces automated acceptance suite and reference-comparison record.

- [ ] **Step 1: Write failing route tests**

```ts
for (const path of ['/', '/wiki/', '/guides/how-to-play/']) {
  test(`${path} loads with one h1`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('main')).toBeVisible()
  })
}

test('/zh/ is not generated', async ({ page }) => {
  const response = await page.goto('/zh/')
  expect(response?.status()).toBe(404)
})
```

- [ ] **Step 2: Add responsive assertions**

At 390×844 assert mobile nav and collapsible article TOC; at 768×1024 assert two-column eligible cards; at 1440×1000 assert desktop primary navigation, three-column eligible cards, and sticky article rail. Assert no horizontal page overflow.

- [ ] **Step 3: Add accessibility assertions**

Run axe on all three routes. Keyboard-test skip link, mobile menu, FAQ and TOC. Assert landmarks, heading order, meaningful image alt text, and visible focus. Fail serious and critical axe findings.

- [ ] **Step 4: Run and observe integration failures**

Run: `npm run test:e2e`.

Expected: any failures identify concrete route, responsive, or accessibility gaps.

- [ ] **Step 5: Compare against the live reference**

At 390, 768, and 1440 px record header behavior, hero density, module order, container/rail widths, card geometry, vertical rhythm, borders/radii/shadows, typography hierarchy, and footer grouping in `visual-baseline-notes.md`. Correct only reference mismatches; do not introduce new motifs or modules.

- [ ] **Step 6: Run the full matrix**

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Expected: every command exits 0 and only the three approved content routes plus framework-required 404/system assets are emitted.

- [ ] **Step 7: Perform final manual acceptance**

Confirm exact homepage order; consistent taxonomy order; no broken links; no Grain Rot assets/content; no prohibited modules; editorial rather than marketing hero; dense sitemap footer; responsive article TOC; and no empty locale pages.

- [ ] **Step 8: Commit**

```powershell
git add tests src docs/superpowers/plans/2026-08-23-corsair-cove-wiki-v1.md
git commit -m "test: verify Corsair Cove wiki v1"
```

---

## Execution Order Summary

1. Bootstrap strict project and testing foundation.
2. Establish reference-constrained tokens and semantic primitives.
3. Build and validate the English MDX content index.
4. Add registered-but-disabled future locale architecture.
5. Implement shared header, navigation, cards, and footer.
6. Implement `/` in exact approved order and connect approved images.
7. Implement `/wiki/` as the reference category-page adaptation.
8. Implement `/guides/how-to-play/`, MDX components, responsive TOC, and related navigation.
9. Add route SEO, structured data, sitemap, and robots.
10. Run responsive/reference, accessibility, route, content, build, and full acceptance verification.

No task creates full category hubs, dynamic article routes, translated pages, bulk articles, unverified mechanics, or additional product features.

