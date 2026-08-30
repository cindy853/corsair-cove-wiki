import { cleanup, screen } from '@testing-library/react'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import ArticlePage from '@/app/guides/how-to-play/page'
import HomePage from '@/app/page'
import { getPublishedArticles } from '@/content/load-content'
import { renderWithApp } from '@/test/render'

const homeDescription = 'The main Corsair Cove Wiki hub for practical game guides covering buildings, population, resources, trading, exploration, and the Golden City.'
const wikiDescription = 'Browse the Corsair Cove Wiki index of guide articles and game-system categories, including buildings, population, resources, trading, and exploration.'
const shellArticleManifest = [{
  category: 'guides',
  draft: false,
  path: '/guides/how-to-play/',
  title: 'Corsair Cove Beginner Guide: How to Play',
}]

function expectMetadataValues(
  metadata: Awaited<ReturnType<typeof import('./metadata')['buildPageMetadata']>>,
  expected: Readonly<{
    description: string
    image: string
    path: string
    title: string
    type: 'article' | 'website'
  }>,
) {
  expect(metadata.title).toBe(expected.title)
  expect(metadata.description).toBe(expected.description)
  expect(metadata.alternates?.canonical).toBe(expected.path)
  expect(metadata.alternates?.languages).toBeUndefined()
  expect(metadata.openGraph).toMatchObject({
    description: expected.description,
    title: expected.title,
    type: expected.type,
    url: expected.path,
  })
  expect(metadata.openGraph?.images).toEqual([expect.objectContaining({ url: expected.image })])
}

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
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://wiki.corsair-cove.test/')
}

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

describe('rendered structured data', () => {
  it('renders one WebSite record on home without changing its single H1', async () => {
    await prepareArticleEnvironment()
    renderWithApp(await HomePage())

    const scripts = document.querySelectorAll('script[type="application/ld+json"]')
    expect(scripts).toHaveLength(1)
    expect(JSON.parse(scripts[0].textContent ?? '')['@type']).toBe('WebSite')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it('renders one Article and one BreadcrumbList record without changing the article H1', async () => {
    await prepareArticleEnvironment()
    renderWithApp(createElement(ArticlePage))

    const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
    expect(scripts).toHaveLength(2)
    expect(scripts.map((script) => JSON.parse(script.textContent ?? '')['@type']))
      .toEqual(['TechArticle', 'BreadcrumbList'])
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it('escapes less-than characters before JSON-LD reaches a script element', async () => {
    const { WebSiteJsonLd } = await import('./structured-data')
    const markup = renderToStaticMarkup(createElement(WebSiteJsonLd, {
      description: 'Reference </script><script>alert(1)</script>',
    }))

    expect(markup).not.toContain('</script><script>alert(1)</script>')
    expect(markup).toContain('\\u003c/script>')
  })
})

describe('site origin contract', () => {
  it('uses one deterministic localhost fallback outside production', async () => {
    const { resolveSiteOrigin } = await import('./metadata')

    expect(resolveSiteOrigin(undefined, 'test').toString()).toBe('http://localhost:3000/')
    expect(resolveSiteOrigin('', 'development').toString()).toBe('http://localhost:3000/')
  })

  it.each([
    'javascript:alert(1)',
    'ftp://wiki.corsair-cove.test',
    'https://wiki.corsair-cove.test/path',
    'https://wiki.corsair-cove.test/?preview=true',
    'https://user:secret@wiki.corsair-cove.test',
    'not a url',
  ])('rejects invalid or non-http(s) production origin %s', async (value) => {
    const { resolveSiteOrigin } = await import('./metadata')

    expect(() => resolveSiteOrigin(value, 'production')).toThrow(/NEXT_PUBLIC_SITE_URL/)
  })

  it('rejects a missing production origin and normalizes a valid trailing slash', async () => {
    const { resolveSiteOrigin } = await import('./metadata')

    expect(() => resolveSiteOrigin(undefined, 'production')).toThrow(/NEXT_PUBLIC_SITE_URL/)
    expect(resolveSiteOrigin('https://wiki.corsair-cove.test', 'production').toString())
      .toBe('https://wiki.corsair-cove.test/')
  })
})

describe('route metadata', () => {
  it('builds canonical metadata without empty language alternates', async () => {
    const { buildPageMetadata } = await import('./metadata')
    const metadata = buildPageMetadata({
      description: 'Guide summary',
      image: { alt: 'Settlement image', url: '/images/guide.jpg' },
      path: '/guides/how-to-play/',
      title: 'Guide title',
      type: 'article',
    })

    expect(metadata.alternates?.canonical).toBe('/guides/how-to-play/')
    expect(metadata.alternates?.languages).toBeUndefined()
  })

  it('publishes original homepage and wiki metadata with approved social images', async () => {
    const [{ metadata: homeMetadata }, { metadata: wikiMetadata }] = await Promise.all([
      import('@/app/page'),
      import('@/app/wiki/page'),
    ])

    expectMetadataValues(homeMetadata, {
      description: homeDescription,
      image: '/images/hero/steam-page-background.png',
      path: '/',
      title: 'Corsair Cove Wiki — Guides, Buildings & Exploration',
      type: 'website',
    })
    expectMetadataValues(wikiMetadata, {
      description: wikiDescription,
      image: '/images/hero/steam-page-background.png',
      path: '/wiki/',
      title: 'Wiki Index — Corsair Cove Guides & Game Systems',
      type: 'website',
    })
  })

  it('derives article metadata from the same validated static article record', async () => {
    await prepareArticleEnvironment()
    const [{ generateMetadata }, { buildArticleSeoInput, buildPageMetadata }, { findStaticArticle, readStaticArticles }] = await Promise.all([
      import('@/app/guides/how-to-play/page'),
      import('./metadata'),
      import('@/content/article-content'),
    ])
    const article = findStaticArticle(readStaticArticles(), '/guides/how-to-play/')
    const articleSeoInput = buildArticleSeoInput(article)
    const metadata = await generateMetadata()

    expect(articleSeoInput.title).toBe(article.seo?.title)
    expect(articleSeoInput.description).toBe(article.seo?.description)
    expect(metadata).toEqual(buildPageMetadata(articleSeoInput))
    expectMetadataValues(metadata, {
      description: 'Learn the verified settlement, population, production, trading, exploration, and Golden City preparation basics in Corsair Cove.',
      image: '/images/screenshots/steam-screenshot-01.jpg',
      path: '/guides/how-to-play/',
      title: 'How to Play Corsair Cove: Beginner Guide',
      type: 'article',
    })
  })

  it('uses a second validated article path for canonical and Open Graph metadata', async () => {
    await prepareArticleEnvironment()
    const [{ buildArticleSeoInput, buildPageMetadata }, { readStaticArticles }] = await Promise.all([
      import('./metadata'),
      import('@/content/article-content'),
    ])
    const article = {
      ...readStaticArticles()[0],
      path: '/guides/advanced-settlement/',
    }

    const input = buildArticleSeoInput(article)
    const metadata = buildPageMetadata(input)

    expect(input.path).toBe('/guides/advanced-settlement/')
    expect(metadata.alternates?.canonical).toBe('/guides/advanced-settlement/')
    expect(metadata.openGraph?.url).toBe('/guides/advanced-settlement/')
  })

  it('rejects an article path that is not a canonical local path', async () => {
    await prepareArticleEnvironment()
    const [{ buildArticleSeoInput }, { readStaticArticles }] = await Promise.all([
      import('./metadata'),
      import('@/content/article-content'),
    ])
    const article = {
      ...readStaticArticles()[0],
      path: '/guides/not canonical/',
    }

    expect(() => buildArticleSeoInput(article)).toThrow(/canonical local path/i)
  })
})

describe('crawl surfaces', () => {
  it('contains the aggregate, category, and published article route URLs without locale paths', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://wiki.corsair-cove.test/')
    vi.stubEnv('CORSAIR_COVE_SHELL_ARTICLES', JSON.stringify(shellArticleManifest))
    const { default: sitemap } = await import('@/app/sitemap')
    const entries = await sitemap()

    expect(entries.map((item) => new URL(item.url).pathname))
      .toEqual([
        '/',
        '/wiki/',
        '/guides/',
        '/golden-city/',
        '/population/',
        '/resources/',
        '/buildings/',
        '/trading/',
        '/exploration/',
        '/updates/',
        '/guides/how-to-play/',
      ])
    expect(entries.map((item) => item.url)).toEqual([
      'https://wiki.corsair-cove.test/',
      'https://wiki.corsair-cove.test/wiki/',
      'https://wiki.corsair-cove.test/guides/',
      'https://wiki.corsair-cove.test/golden-city/',
      'https://wiki.corsair-cove.test/population/',
      'https://wiki.corsair-cove.test/resources/',
      'https://wiki.corsair-cove.test/buildings/',
      'https://wiki.corsair-cove.test/trading/',
      'https://wiki.corsair-cove.test/exploration/',
      'https://wiki.corsair-cove.test/updates/',
      'https://wiki.corsair-cove.test/guides/how-to-play/',
    ])
    expect(JSON.stringify(entries)).not.toMatch(/\/(?:zh|ja|de|fr)(?:\/|\")/)
  })

  it('allows normal crawling and references the absolute sitemap URL', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://wiki.corsair-cove.test/')
    const { default: robots } = await import('@/app/robots')

    expect(await robots()).toEqual({
      rules: { allow: '/', userAgent: '*' },
      sitemap: 'https://wiki.corsair-cove.test/sitemap.xml',
    })
  })

  it('derives article sitemap entries from the validated published manifest', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://wiki.corsair-cove.test/')
    vi.stubEnv('CORSAIR_COVE_SHELL_ARTICLES', JSON.stringify([
      ...shellArticleManifest,
      {
        category: 'guides',
        draft: false,
        path: '/guides/advanced-settlement/',
        title: 'Advanced Settlement',
      },
    ]))
    const { default: sitemap } = await import('@/app/sitemap')

    expect((await sitemap()).map((item) => new URL(item.url).pathname)).toEqual([
      '/',
      '/wiki/',
      '/guides/',
      '/golden-city/',
      '/population/',
      '/resources/',
      '/buildings/',
      '/trading/',
      '/exploration/',
      '/updates/',
      '/guides/how-to-play/',
      '/guides/advanced-settlement/',
    ])
  })

  it('connects a complete static web manifest without creating an app route', async () => {
    const [{ metadata }, manifestSource] = await Promise.all([
      import('@/app/layout'),
      readFile(join(process.cwd(), 'public', 'site.webmanifest'), 'utf8'),
    ])
    const manifest = JSON.parse(manifestSource)

    expect(metadata.manifest).toBe('/site.webmanifest')
    expect(manifest).toMatchObject({
      background_color: '#12100b',
      description: 'A practical reference for building a connected pirate haven, balancing its people and production, and preparing ships for the Seven Seas.',
      display: 'standalone',
      lang: 'en',
      name: 'Corsair Cove Wiki',
      scope: '/',
      short_name: 'Corsair Cove Wiki',
      start_url: '/',
      theme_color: '#1d1b19',
    })
    expect(manifest.icons).toEqual([
      { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ])
  })
})

describe('structured-data fields', () => {
  it('uses visible fan-wiki Organization publisher identity without an official-game claim', async () => {
    await prepareArticleEnvironment()
    renderWithApp(await HomePage())

    const value = JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent ?? '')
    expect(value).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      description: homeDescription,
      name: 'Corsair Cove Wiki',
      publisher: {
        '@id': 'https://wiki.corsair-cove.test/#organization',
        '@type': 'Organization',
        description: 'Fan-made community reference for Corsair Cove.',
        logo: {
          '@type': 'ImageObject',
          url: 'https://wiki.corsair-cove.test/images/logo/corsair-cove-wiki-mark.png',
        },
        name: 'Corsair Cove Wiki',
        url: 'https://wiki.corsair-cove.test/',
      },
      url: 'https://wiki.corsair-cove.test/',
    })
    expect(value.name).toBe(screen.getByRole('heading', { level: 1 }).textContent)
    expect(screen.getByTestId('hero-deck')).toHaveTextContent(
      'A practical reference for building a connected pirate haven, balancing its people and production, and preparing ships for the Seven Seas.',
    )
    expect(value.description).toBe(homeDescription)
    expect(value).not.toHaveProperty('alternateName')
    expect(JSON.stringify(value.publisher)).not.toMatch(/developer|official/i)
  })

  it('uses only visible article and breadcrumb fields with no prohibited rich-result claims', async () => {
    await prepareArticleEnvironment()
    renderWithApp(createElement(ArticlePage))

    const values = Array.from(document.querySelectorAll('script[type="application/ld+json"]'), (script) => (
      JSON.parse(script.textContent ?? '')
    ))
    expect(values[0]).toEqual({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      articleSection: 'Guides',
      dateModified: '2026-08-23',
      datePublished: '2026-08-23',
      description: 'Build a dependable pirate haven, keep people and production in balance, and prepare your first voyages without relying on unverified shortcuts.',
      headline: 'Corsair Cove Beginner Guide: How to Play',
      image: {
        '@type': 'ImageObject',
        caption: 'Vertical settlement, cliffs, waterfalls',
        url: 'https://wiki.corsair-cove.test/images/screenshots/steam-screenshot-01.jpg',
      },
      mainEntityOfPage: 'https://wiki.corsair-cove.test/guides/how-to-play/',
      publisher: {
        '@id': 'https://wiki.corsair-cove.test/#organization',
        '@type': 'Organization',
        description: 'Fan-made community reference for Corsair Cove.',
        logo: {
          '@type': 'ImageObject',
          url: 'https://wiki.corsair-cove.test/images/logo/corsair-cove-wiki-mark.png',
        },
        name: 'Corsair Cove Wiki',
        url: 'https://wiki.corsair-cove.test/',
      },
    })
    expect(values[1]).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', item: 'https://wiki.corsair-cove.test/', name: 'Home', position: 1 },
        { '@type': 'ListItem', item: 'https://wiki.corsair-cove.test/guides/', name: 'Guides', position: 2 },
        { '@type': 'ListItem', item: 'https://wiki.corsair-cove.test/guides/how-to-play/', name: 'How to Play', position: 3 },
      ],
    })
    expect(JSON.stringify(values)).not.toMatch(/author|rating|price|faqpage|developer|official/i)
  })
})
