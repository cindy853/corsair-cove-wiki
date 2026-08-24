import { cleanup, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { renderWithApp } from '@/test/render'

import WikiPage from './page'

const serializedArticles = JSON.stringify([{
  category: 'guides',
  description: 'Build a dependable pirate haven, keep people and production in balance, and prepare your first voyages without relying on unverified shortcuts.',
  draft: false,
  featured: true,
  image: '/images/screenshots/steam-screenshot-01.jpg',
  imageAlt: 'Vertical settlement, cliffs, waterfalls',
  path: '/guides/how-to-play/',
  publishedAt: '2026-08-23',
  title: 'Corsair Cove Beginner Guide: How to Play',
  updatedAt: '2026-08-23',
}])

const expectedModules = [
  'category-hero',
  'page-anchors',
  'introduction',
  'category-reference',
  'categories',
  'featured-articles',
  'all-articles',
  'explore-more',
  'back-home',
]

const expectedCategoryNames = [
  'Guides',
  'Golden City',
  'Population',
  'Resources',
  'Buildings',
  'Trading',
  'Exploration',
  'Updates',
]

const approvedCategoryKeys = [
  'guides',
  'golden-city',
  'population',
  'resources',
  'buildings',
  'trading',
  'exploration',
  'updates',
]

async function renderWikiPage() {
  vi.stubEnv('CORSAIR_COVE_SHELL_ARTICLES', serializedArticles)
  renderWithApp(await WikiPage())
}

function localHrefResolves(href: string): boolean {
  const parsed = new URL(href, 'https://corsair-cove.test/wiki/')
  const canonicalPath = parsed.pathname === '/' ? '/' : `${parsed.pathname.replace(/\/$/, '')}/`
  const approvedPath = [
    '/',
    '/wiki/',
    '/guides/how-to-play/',
    ...approvedCategoryKeys.map((key) => `/${key}/`),
  ].includes(canonicalPath)
  if (!approvedPath) return false
  if (!parsed.hash) return true
  return Boolean(document.getElementById(parsed.hash.slice(1)))
}

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

describe('Corsair Cove wiki aggregate', () => {
  it('renders the approved modules in their exact order with one page heading', async () => {
    await renderWikiPage()

    expect(screen.getAllByTestId('wiki-module').map((node) => node.dataset.module)).toEqual(
      expectedModules,
    )
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Corsair Cove Wiki')
  })

  it('derives exactly three honest counts from eight categories and one published guide', async () => {
    await renderWikiPage()

    const hero = document.querySelector('[data-module="category-hero"]') as HTMLElement
    expect(within(hero).getByText('Wiki')).toBeVisible()
    expect(within(hero).getAllByTestId('wiki-count').map((count) => count.textContent)).toEqual([
      '8Categories',
      '1Published article',
      '1Published guide',
    ])
  })

  it('preserves the exact approved category order in the reference table and card grid', async () => {
    await renderWikiPage()

    const reference = screen.getByTestId('category-reference-list')
    const referenceRows = within(reference).getAllByRole('row').slice(1)
    expect(referenceRows.map((row) => within(row).getAllByRole('cell')[0].textContent)).toEqual(
      expectedCategoryNames,
    )

    const categoryList = screen.getByTestId('wiki-category-list')
    expect(within(categoryList).getAllByRole('heading', { level: 3 }).map((heading) => (
      heading.textContent
    ))).toEqual(expectedCategoryNames)
    expect(within(categoryList).getAllByRole('link').map((link) => link.getAttribute('href')))
      .toEqual(approvedCategoryKeys.map((key) => `/${key}`))
  })

  it('distinguishes the published guide from seven planned category areas', async () => {
    await renderWikiPage()

    const reference = screen.getByTestId('category-reference-list')
    expect(within(reference).getByText('1 published article')).toBeVisible()
    expect(within(reference).getAllByText('Planned coverage')).toHaveLength(7)
  })

  it('keeps every On This Page destination present on the current page', async () => {
    await renderWikiPage()

    const navigation = screen.getByRole('navigation', { name: 'On This Page' })
    const anchors = within(navigation).getAllByRole('link')
    expect(anchors.length).toBeGreaterThan(0)
    for (const anchor of anchors) {
      const href = anchor.getAttribute('href')
      expect(href).toMatch(/^#[a-z0-9-]+$/)
      expect(document.getElementById(href!.slice(1))).toBeInTheDocument()
    }
  })

  it('does not introduce search, sort, or filter controls', async () => {
    await renderWikiPage()

    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.queryByText(/sort by/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /filter|sort/i })).not.toBeInTheDocument()
  })

  it('renders the canonical published guide once and does not duplicate it under All Articles', async () => {
    await renderWikiPage()

    expect(document.querySelectorAll('.article-card')).toHaveLength(1)
    const featured = document.querySelector('[data-module="featured-articles"]') as HTMLElement
    const guide = within(featured).getByRole('link', {
      name: /Corsair Cove Beginner Guide: How to Play/i,
    })
    expect(guide).toHaveAttribute('href', '/guides/how-to-play')

    const allArticles = document.querySelector('[data-module="all-articles"]') as HTMLElement
    expect(allArticles).toHaveTextContent(
      'The current published article is featured above and is not repeated here.',
    )
    expect(within(allArticles).queryByRole('link')).not.toBeInTheDocument()
  })

  it('offers exactly three approved Explore More category routes', async () => {
    await renderWikiPage()

    const exploreMore = document.querySelector('[data-module="explore-more"]') as HTMLElement
    const links = within(exploreMore).getAllByRole('link')
    expect(links).toHaveLength(3)

    const paths = links.map((link) => new URL(
      link.getAttribute('href')!,
      'https://corsair-cove.test/wiki/',
    ).pathname)
    expect(paths).toEqual(['/golden-city', '/buildings', '/exploration'])
  })

  it('keeps every local link on an approved route or an existing page anchor', async () => {
    await renderWikiPage()

    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    expect(hrefs.filter((href) => typeof href !== 'string' || !localHrefResolves(href))).toEqual([])
  })

  it('returns home through the final module', async () => {
    await renderWikiPage()

    const backHome = document.querySelector('[data-module="back-home"]') as HTMLElement
    expect(within(backHome).getByRole('link', { name: /back to home/i })).toHaveAttribute('href', '/')
  })
})
