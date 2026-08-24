import { act, cleanup, screen, waitFor, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import RootLayout from '@/app/layout'
import { ArticleMdx } from '@/components/mdx/mdx-components'
import { TableOfContents } from '@/components/article/table-of-contents'
import { extractHeadings } from '@/content/heading-tree'
import { getPublishedArticles } from '@/content/load-content'
import { renderWithApp } from '@/test/render'

import ArticlePage from './page'

const expectedHeadings = [
  { depth: 2, id: 'establish-the-settlement-loop', text: 'Establish the Settlement Loop' },
  { depth: 3, id: 'connect-before-you-expand', text: 'Connect Before You Expand' },
  { depth: 2, id: 'balance-population-drifters-and-fetchers', text: 'Balance Population, Drifters, and Fetchers' },
  { depth: 3, id: 'diagnose-an-empty-workforce', text: 'Diagnose an Empty Workforce' },
  { depth: 2, id: 'build-production-around-clear-routes', text: 'Build Production Around Clear Routes' },
  { depth: 3, id: 'add-capacity-only-after-finding-the-bottleneck', text: 'Add Capacity Only After Finding the Bottleneck' },
  { depth: 2, id: 'use-resources-and-trading-deliberately', text: 'Use Resources and Trading Deliberately' },
  { depth: 2, id: 'explore-when-the-haven-can-support-a-ship', text: 'Explore When the Haven Can Support a Ship' },
  { depth: 3, id: 'read-the-compass-as-a-plan', text: 'Read the Compass as a Plan' },
  { depth: 2, id: 'prepare-for-the-golden-city', text: 'Prepare for the Golden City' },
  { depth: 2, id: 'frequently-asked-questions', text: 'Frequently Asked Questions' },
  { depth: 3, id: 'does-extra-housing-create-drifters', text: 'Does Extra Housing Create Drifters?' },
  { depth: 3, id: 'why-is-a-connected-building-still-idle', text: 'Why Is a Connected Building Still Idle?' },
  { depth: 3, id: 'should-i-rush-the-golden-city', text: 'Should I Rush the Golden City?' },
] as const

const expectedTree = [
  { id: 'establish-the-settlement-loop', text: 'Establish the Settlement Loop', children: [
    { id: 'connect-before-you-expand', text: 'Connect Before You Expand', children: [] },
  ] },
  { id: 'balance-population-drifters-and-fetchers', text: 'Balance Population, Drifters, and Fetchers', children: [
    { id: 'diagnose-an-empty-workforce', text: 'Diagnose an Empty Workforce', children: [] },
  ] },
  { id: 'build-production-around-clear-routes', text: 'Build Production Around Clear Routes', children: [
    { id: 'add-capacity-only-after-finding-the-bottleneck', text: 'Add Capacity Only After Finding the Bottleneck', children: [] },
  ] },
  { id: 'use-resources-and-trading-deliberately', text: 'Use Resources and Trading Deliberately', children: [] },
  { id: 'explore-when-the-haven-can-support-a-ship', text: 'Explore When the Haven Can Support a Ship', children: [
    { id: 'read-the-compass-as-a-plan', text: 'Read the Compass as a Plan', children: [] },
  ] },
  { id: 'prepare-for-the-golden-city', text: 'Prepare for the Golden City', children: [] },
  { id: 'frequently-asked-questions', text: 'Frequently Asked Questions', children: [
    { id: 'does-extra-housing-create-drifters', text: 'Does Extra Housing Create Drifters?', children: [] },
    { id: 'why-is-a-connected-building-still-idle', text: 'Why Is a Connected Building Still Idle?', children: [] },
    { id: 'should-i-rush-the-golden-city', text: 'Should I Rush the Golden City?', children: [] },
  ] },
] as const

async function staticArticlePayload() {
  const articles = await getPublishedArticles('en')
  return articles.map((article) => {
    const publicRecord: Record<string, unknown> = { ...article }
    delete publicRecord.sourcePath
    return publicRecord
  })
}

async function prepareArticleEnvironment() {
  const articles = await staticArticlePayload()
  vi.stubEnv('CORSAIR_COVE_ARTICLES', JSON.stringify(articles))
  vi.stubEnv('CORSAIR_COVE_SHELL_ARTICLES', JSON.stringify(articles.map((article) => ({
    category: article.category,
    description: article.description,
    draft: article.draft,
    featured: article.featured,
    image: article.image,
    imageAlt: article.imageAlt,
    path: article.path,
    publishedAt: article.publishedAt,
    title: article.title,
    updatedAt: article.updatedAt,
  }))))
}

async function renderArticlePage() {
  await prepareArticleEnvironment()
  renderWithApp(await ArticlePage())
}

function renderedLocalPath(href: string): string {
  const parsed = new URL(href, 'https://corsair-cove.test/guides/how-to-play/')
  const pathname = parsed.pathname === '/' ? '/' : `${parsed.pathname.replace(/\/$/, '')}/`
  return `${pathname}${parsed.hash}`
}

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('How to Play article route', () => {
  it('renders the exact breadcrumb and validated article header in editorial order', async () => {
    await renderArticlePage()

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumb).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(within(breadcrumb).getByRole('link', { name: 'Guides' })).toHaveAttribute('href', '/wiki#guides')
    const current = within(breadcrumb).getByText('How to Play')
    expect(current).toHaveAttribute('aria-current', 'page')
    expect(current.closest('a')).toBeNull()

    const article = screen.getByRole('article')
    expect(within(article).getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(within(article).getByRole('heading', { level: 1 })).toHaveTextContent(
      'Corsair Cove Beginner Guide: How to Play',
    )
    const metadata = within(article).getByTestId('article-metadata')
    expect(metadata).toHaveTextContent('Guides')
    expect(metadata).toHaveTextContent('Beginner')
    expect(within(metadata).getByText('Updated August 23, 2026')).toHaveAttribute(
      'datetime',
      '2026-08-23',
    )
    const deck = within(article).getByTestId('article-deck')
    expect(deck).toHaveTextContent('Build a dependable pirate haven, keep people and production in balance')

    const ordered = [
      breadcrumb,
      metadata,
      within(article).getByRole('heading', { level: 1 }),
      deck,
      within(article).getByRole('img').closest('figure')!,
      within(article).getByTestId('mobile-table-of-contents'),
      within(article).getByTestId('article-body'),
      within(article).getByTestId('all-guides-link'),
    ]
    for (let index = 0; index < ordered.length - 1; index += 1) {
      expect(ordered[index].compareDocumentPosition(ordered[index + 1]))
        .toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    }
  })

  it('keeps the featured article image lazy and non-priority', async () => {
    await renderArticlePage()

    const image = screen.getByRole('img', { name: 'Vertical settlement, cliffs, waterfalls' })
    expect(image).toHaveAttribute('loading', 'lazy')
    expect(image).not.toHaveAttribute('fetchpriority', 'high')
  })

  it('renders matching desktop and mobile heading trees with real unique targets', async () => {
    await renderArticlePage()

    const article = screen.getByRole('article')
    const desktop = within(article).getByRole('navigation', { name: 'On This Page' })
    const mobile = within(article).getByTestId('mobile-table-of-contents')
    expect(within(mobile).getByText('On This Page', { selector: 'summary' })).toBeVisible()

    for (const toc of [desktop, mobile]) {
      const links = within(toc).getAllByRole('link')
      expect(links.map((link) => link.textContent)).toEqual(expectedHeadings.map(({ text }) => text))
      expect(links.map((link) => link.getAttribute('href'))).toEqual(
        expectedHeadings.map(({ id }) => `#${id}`),
      )
      const establish = within(toc).getByRole('link', { name: 'Establish the Settlement Loop' })
      expect(within(establish.closest('li')!).getByRole('link', { name: 'Connect Before You Expand' }))
        .toBeInTheDocument()
    }

    const renderedHeadings = within(article).getByTestId('article-body').querySelectorAll('h2[id], h3[id]')
    expect(Array.from(renderedHeadings, (heading) => heading.id)).toEqual(
      expectedHeadings.map(({ id }) => id),
    )
    expect(new Set(Array.from(renderedHeadings, (heading) => heading.id)).size)
      .toBe(renderedHeadings.length)
    for (const { id } of expectedHeadings) {
      expect(document.getElementById(id)).toBeInTheDocument()
    }
  })

  it('keeps duplicate-collision IDs identical between extraction and rendering', () => {
    const source = '## A\n\n### A-2\n\n## A\n'
    expect(extractHeadings(source).map(({ id }) => id)).toEqual(['a', 'a-2', 'a-3'])

    renderWithApp(<ArticleMdx source={source} />)
    expect(Array.from(
      screen.getByTestId('article-body').querySelectorAll('h2[id], h3[id]'),
      (heading) => heading.id,
    )).toEqual(['a', 'a-2', 'a-3'])
  })

  it('renders the table, callout, and FAQ as semantic approved content', async () => {
    await renderArticlePage()

    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
      'Check',
      'What to inspect',
      'Why it matters',
    ])
    expect(within(table).getAllByRole('row')).toHaveLength(5)
    expect(table.closest('[role="region"]')).toHaveAttribute('tabindex', '0')

    const callout = screen.getByRole('complementary', { name: 'Keep one reserve' })
    expect(callout).toHaveTextContent('Leave some Drifters unassigned')

    expect(screen.getByRole('heading', { level: 2, name: 'Frequently Asked Questions' })).toBeVisible()
    expect(screen.getByRole('heading', { level: 3, name: 'Does Extra Housing Create Drifters?' })).toBeVisible()
    expect(screen.getByText(/Housing provides capacity, but it does not confirm/)).toBeVisible()
  })

  it('omits empty adjacent and related sections and keeps both All Guides links honest', async () => {
    await renderArticlePage()

    expect(screen.queryByRole('navigation', { name: 'Article navigation' })).not.toBeInTheDocument()
    expect(screen.queryByTestId('related-articles')).not.toBeInTheDocument()
    expect(screen.queryByText('No additional published guides yet.')).not.toBeInTheDocument()
    expect(document.querySelector('a[href*="beginner-tips"]')).not.toBeInTheDocument()

    const allGuidesLinks = screen.getAllByRole('link', { name: 'All Guides' })
    expect(allGuidesLinks).toHaveLength(2)
    expect(allGuidesLinks.every((link) => link.getAttribute('href') === '/wiki')).toBe(true)
  })

  it('keeps every article-local link on an approved route or a rendered article anchor', async () => {
    await renderArticlePage()

    const links = within(screen.getByRole('article')).getAllByRole('link')
    const invalid = links.filter((link) => {
      const href = link.getAttribute('href')
      if (!href) return true
      const resolved = renderedLocalPath(href)
      if (resolved.startsWith('/guides/how-to-play/#')) {
        return !document.getElementById(resolved.split('#')[1])
      }
      return !['/', '/wiki/', '/wiki/#guides', '/guides/how-to-play/'].includes(resolved)
    })
    expect(invalid).toEqual([])
  })

  it('rejects arbitrary MDX script output and unsafe links before rendering', () => {
    expect(() => renderWithApp(
      <ArticleMdx source={'## Safe\n\n<script>window.hacked = true</script>'} />,
    )).toThrow(/script.*not approved/i)
    expect(() => renderWithApp(
      <ArticleMdx source={'## Safe\n\n[Bad](javascript:alert(1))'} />,
    )).toThrow(/link.*unsafe/i)

    renderWithApp(<ArticleMdx source={'## Safe\n\n[Good](/wiki/)'} />)
    expect(screen.getByRole('link', { name: 'Good' })).toHaveAttribute('href', '/wiki/')
  })

  it('updates active TOC state through IntersectionObserver and disconnects on cleanup', async () => {
    let callback: IntersectionObserverCallback | undefined
    const observe = vi.fn()
    const disconnect = vi.fn()
    class FakeIntersectionObserver {
      constructor(nextCallback: IntersectionObserverCallback) {
        callback = nextCallback
      }
      disconnect = disconnect
      observe = observe
      takeRecords = vi.fn(() => [])
      unobserve = vi.fn()
      root = null
      rootMargin = ''
      thresholds = []
    }
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)

    const rendered = renderWithApp(<>
      <h2 id="establish-the-settlement-loop">Establish the Settlement Loop</h2>
      <h3 id="connect-before-you-expand">Connect Before You Expand</h3>
      <TableOfContents headings={expectedTree.slice(0, 1)} variant="desktop" />
    </>)

    await waitFor(() => expect(observe).toHaveBeenCalledTimes(2))
    act(() => callback?.([{
      isIntersecting: true,
      target: document.getElementById('connect-before-you-expand')!,
    } as unknown as IntersectionObserverEntry], {} as IntersectionObserver))
    expect(screen.getByRole('link', { name: 'Connect Before You Expand' }))
      .toHaveAttribute('aria-current', 'location')

    rendered.unmount()
    expect(disconnect).toHaveBeenCalledOnce()
  })

  it('keeps ordinary anchors available when IntersectionObserver is absent', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    renderWithApp(<TableOfContents headings={expectedTree.slice(0, 1)} variant="desktop" />)

    expect(screen.getByRole('link', { name: 'Establish the Settlement Loop' }))
      .toHaveAttribute('href', '#establish-the-settlement-loop')
  })

  it('composes inside the shared root shell without duplicating the page heading', async () => {
    await prepareArticleEnvironment()
    const article = await ArticlePage()
    const markup = renderToStaticMarkup(await RootLayout({ children: article }))

    expect(markup).toContain('class="site-header"')
    expect(markup).toContain('class="article-page"')
    expect(markup).toContain('class="site-footer"')
    expect(markup.match(/<h1/g)).toHaveLength(1)
  })
})
