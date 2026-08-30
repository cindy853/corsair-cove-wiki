import { cleanup, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { categories } from '@/content/categories'
import { renderWithApp } from '@/test/render'

import HomePage from './page'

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
  'hero',
  'official-media',
  'latest-updates',
  'featured-guides',
  'journey',
  'category-explorer',
  'game-overview',
  'game-facts',
  'buildings',
  'population',
  'trading',
  'resources',
  'golden-city',
  'faq',
  'final-cta',
]

const expectedJourney = [
  'Beginner Guide',
  'Grow Population',
  'Build Production Chains',
  'Unlock Trade and Resources',
  'Reach the Golden City',
]

const expectedImageSources = [
  '/images/hero/official-youtube-trailer.jpg',
  '/images/hero/steam-header.jpg',
  '/images/hero/steam-page-background.png',
  '/images/screenshots/steam-screenshot-01.jpg',
  '/images/screenshots/steam-screenshot-02.jpg',
  '/images/screenshots/steam-screenshot-03.jpg',
  '/images/screenshots/steam-screenshot-04.jpg',
  '/images/screenshots/steam-screenshot-05.jpg',
  '/images/screenshots/steam-screenshot-06.jpg',
  '/images/screenshots/steam-screenshot-07.jpg',
  '/images/screenshots/steam-screenshot-08.jpg',
  '/images/screenshots/steam-screenshot-09.jpg',
  '/images/screenshots/steam-screenshot-10.jpg',
]

const expectedPreviewMedia = [
  {
    alt: 'Military Fortress connected to a working Corsair Cove settlement network',
    module: 'buildings',
    src: '/images/screenshots/steam-screenshot-03.jpg',
  },
  {
    alt: 'Corsair Cove pirates overlooking their tropical island settlement',
    module: 'population',
    src: '/images/hero/steam-header.jpg',
  },
  {
    alt: 'Corsair Cove captain and Trade Pier interface beside a docked ship',
    module: 'trading',
    src: '/images/screenshots/steam-screenshot-08.jpg',
  },
  {
    alt: 'Livestock and connected settlement structures in Corsair Cove',
    module: 'resources',
    src: '/images/screenshots/steam-screenshot-04.jpg',
  },
  {
    alt: 'Gold-themed island event and reward choices in the Seven Seas',
    module: 'golden-city',
    src: '/images/screenshots/steam-screenshot-07.jpg',
  },
] as const
function localImageSource(image: HTMLElement): string {
  const renderedSource = image.getAttribute('src')
  if (!renderedSource) throw new Error('Rendered homepage image is missing src.')

  const parsed = new URL(renderedSource, 'https://corsair-cove.test')
  return parsed.searchParams.get('url') ?? parsed.pathname
}

async function renderHomePage() {
  vi.stubEnv('CORSAIR_COVE_SHELL_ARTICLES', serializedArticles)
  renderWithApp(await HomePage())
}

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

describe('Corsair Cove homepage', () => {
  it('renders the approved modules in their exact order', async () => {
    await renderHomePage()

    expect(screen.getAllByTestId('home-module').map((node) => node.dataset.module)).toEqual(
      expectedModules,
    )
  })

  it('keeps the hero dense, editorial, and limited to three task actions and facts', async () => {
    await renderHomePage()

    const hero = screen.getAllByTestId('home-module')[0]
    expect(within(hero).getByText('Fan-Made Community Wiki')).toBeVisible()
    expect(within(hero).getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(within(hero).getByRole('heading', { level: 1 })).toHaveTextContent('Corsair Cove Wiki')
    expect(within(hero).getByTestId('hero-deck')).toBeVisible()

    const actions = within(hero).getAllByTestId('hero-action')
    expect(actions.map((action) => action.textContent)).toEqual([
      'Start Beginner Guide',
      'Explore Golden City',
      'Browse Buildings',
    ])
    expect(actions.map((action) => action.getAttribute('href'))).toEqual([
      '/guides/how-to-play',
      '/golden-city',
      '/buildings',
    ])
    expect(within(hero).getAllByTestId('hero-fact')).toHaveLength(3)
    expect(within(hero).getByText('Official Corsair Cove media')).toBeVisible()
  })

  it('places the verified release and English review snapshot between actions and facts', async () => {
    await renderHomePage()

    const hero = screen.getAllByTestId('home-module')[0]
    const actions = within(hero).getByLabelText('Start exploring')
    const snapshot = within(hero).getByTestId('hero-release-review')
    const facts = within(hero).getByRole('list', { name: 'Corsair Cove highlights' })

    expect(snapshot).toHaveTextContent('Released')
    expect(within(snapshot).getByText('31 Jul 2026')).toHaveAttribute('datetime', '2026-07-31')
    expect(snapshot).toHaveTextContent('English Reviews')
    expect(snapshot).toHaveTextContent('Very Positive')
    expect(snapshot).toHaveTextContent('87% of 1,187')
    expect(within(snapshot).getByRole('link', { name: 'Official Steam store' })).toHaveAttribute(
      'href',
      'https://store.steampowered.com/app/1368140/Corsair_Cove/',
    )
    expect(within(snapshot).getByText('24 Aug 2026')).toHaveAttribute('datetime', '2026-08-24')
    expect(actions.compareDocumentPosition(snapshot)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(snapshot.compareDocumentPosition(facts)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('provides every stable category anchor exactly once and preserves category order', async () => {
    await renderHomePage()

    for (const category of categories) {
      expect(document.querySelectorAll(`#${category.key}`)).toHaveLength(1)
    }

    const explorer = screen.getByTestId('category-list')
    expect(within(explorer).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent))
      .toEqual(categories.map((category) => category.name))
  })

  it('renders an honest update status without fabricating an update link', async () => {
    await renderHomePage()

    const updates = document.querySelector('[data-module="latest-updates"]') as HTMLElement
    expect(within(updates).getByText('No published updates yet.')).toBeVisible()
    expect(within(updates).queryByRole('link')).not.toBeInTheDocument()
  })

  it('derives the featured guide from canonical published article metadata', async () => {
    await renderHomePage()

    const featured = document.querySelector('[data-module="featured-guides"]') as HTMLElement
    const guide = within(featured).getByRole('link', {
      name: /Corsair Cove Beginner Guide: How to Play/i,
    })
    expect(guide).toHaveAttribute('href', '/guides/how-to-play')
    expect(featured).toHaveTextContent('Build a dependable pirate haven')
  })

  it('renders the five-step journey in the approved order', async () => {
    await renderHomePage()

    const journey = document.querySelector('[data-module="journey"]') as HTMLElement
    expect(within(journey).getAllByTestId('journey-step').map((step) => (
      within(step).getByRole('heading', { level: 3 }).textContent
    ))).toEqual(expectedJourney)
  })

  it('describes Captain and Crew assignment without claiming both come from population', async () => {
    await renderHomePage()

    const overview = document.querySelector('[data-module="game-overview"]') as HTMLElement
    expect(overview).toHaveTextContent(
      'Ships require an assigned Captain and Crew. Crew comes from the settlement population.',
    )
    expect(overview).not.toHaveTextContent('Ships draw Captain and Crew from that same population.')
  })

  it('renders exactly the approved local image set with meaningful alt text', async () => {
    await renderHomePage()

    const images = screen.getAllByRole('img')
    expect(images.every((image) => Boolean(image.getAttribute('alt')?.trim()))).toBe(true)
    expect(images.map(localImageSource).sort()).toEqual(expectedImageSources)
  })

  it('adds one content-matched official image to each shared structured preview', async () => {
    await renderHomePage()

    for (const expected of expectedPreviewMedia) {
      const module = document.querySelector(`[data-module="${expected.module}"]`) as HTMLElement
      const images = within(module).getAllByRole('img')

      expect(images).toHaveLength(1)
      expect(images[0]).toHaveAccessibleName(expected.alt)
      expect(localImageSource(images[0])).toBe(expected.src)
    }
  })
  it('loads only the fill-mode hero eagerly and keeps every below-fold image lazy', async () => {
    await renderHomePage()

    const images = screen.getAllByRole('img')
    const highPriorityImages = images.filter((image) => image.getAttribute('fetchpriority') === 'high')
    expect(highPriorityImages).toHaveLength(1)
    expect(highPriorityImages[0]).toHaveAccessibleName(/pirate haven built across a tropical cove/i)
    expect(highPriorityImages[0].closest('figure')).toHaveClass('ui-media-figure--fill')

    const belowFoldImages = images.filter((image) => image !== highPriorityImages[0])
    expect(belowFoldImages).toHaveLength(expectedImageSources.length - 1)
    expect(belowFoldImages.every((image) => image.getAttribute('loading') === 'lazy')).toBe(true)
  })

  it('defers the official trailer iframe until an explicit play action and keeps a fallback link', async () => {
    const user = userEvent.setup()
    await renderHomePage()

    const media = document.querySelector('[data-module="official-media"]') as HTMLElement
    expect(within(media).queryByTitle('Official Corsair Cove announcement trailer')).not.toBeInTheDocument()

    await user.click(within(media).getByRole('button', { name: 'Play official trailer' }))

    const trailer = within(media).getByTitle('Official Corsair Cove announcement trailer')
    expect(trailer).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/GsKcFE9oMFA?autoplay=1&rel=0',
    )
    expect(within(media).getByRole('link', { name: /watch on youtube/i })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=GsKcFE9oMFA',
    )
  })

  it('links only to the canonical guide, stable anchors, or verified external media', async () => {
    await renderHomePage()

    const hrefs = screen.getAllByRole('link')
      .map((link) => link.getAttribute('href'))
      .filter((href): href is string => typeof href === 'string')
    const localHrefs = hrefs.filter((href) => !href.startsWith('https://'))
    const externalHrefs = hrefs.filter((href) => href.startsWith('https://'))
    const allowedLocalHrefs = [
      '/guides/how-to-play',
      ...categories.map((category) => `/${category.key}`),
    ]

    expect(localHrefs.every((href) => allowedLocalHrefs.includes(href))).toBe(true)
    expect(externalHrefs).toEqual([
      'https://store.steampowered.com/app/1368140/Corsair_Cove/',
      'https://www.youtube.com/watch?v=GsKcFE9oMFA',
    ])
  })

  it('does not introduce search, filters, newsletter, or pricing UI', async () => {
    await renderHomePage()

    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(document.body).not.toHaveTextContent(/newsletter|pricing|filter/i)
  })
})
