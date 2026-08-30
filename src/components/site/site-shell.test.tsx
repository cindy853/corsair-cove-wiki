import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { act } from 'react'
import { hydrateRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import RootLayout from '@/app/layout'
import { categories } from '@/content/categories'
import type { ArticleRecord } from '@/content/load-content'
import type { ShellArticleSummary } from '@/content/shell-content'

import { ArticleCard, type ArticleSummary } from '../ui/article-card'
import { CategoryCard } from '../ui/category-card'
import { LocaleSwitcher } from './locale-switcher'
import { MobileNavigation } from './mobile-navigation'
import { SiteFooter } from './site-footer'
import { SiteHeader } from './site-header'

const publishedGuide: ArticleSummary = {
  title: 'Corsair Cove Beginner Guide: How to Play',
  description: 'Build a dependable pirate haven.',
  category: 'guides',
  publishedAt: '2026-08-23',
  updatedAt: '2026-08-23',
  image: '/images/screenshots/steam-screenshot-01.jpg',
  imageAlt: 'Vertical settlement, cliffs, waterfalls',
  draft: false,
  featured: true,
  path: '/guides/how-to-play/',
}

const publishedShellGuide: ShellArticleSummary = {
  category: publishedGuide.category,
  draft: false,
  path: '/guides/how-to-play/',
  title: publishedGuide.title,
}

const expectedCategories = [
  'Guides',
  'Golden City',
  'Population',
  'Resources',
  'Buildings',
  'Trading',
  'Exploration',
  'Updates',
]

const serializedShellArticles = JSON.stringify([{
  category: 'guides',
  draft: false,
  path: '/guides/how-to-play/',
  title: 'Corsair Cove Beginner Guide: How to Play',
}])

function installDesktopMediaQuery() {
  let matches = false
  const listeners = new Set<(event: MediaQueryListEvent) => void>()
  const mediaQuery = {
    get matches() { return matches },
    media: '(min-width: 72rem)',
    onchange: null,
    addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.add(listener)
    },
    removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.delete(listener)
    },
    addListener: (listener: (event: MediaQueryListEvent) => void) => listeners.add(listener),
    removeListener: (listener: (event: MediaQueryListEvent) => void) => listeners.delete(listener),
    dispatchEvent: () => true,
  } as MediaQueryList

  vi.stubGlobal('matchMedia', () => mediaQuery)

  return {
    enterDesktop() {
      matches = true
      const event = { matches, media: mediaQuery.media } as MediaQueryListEvent
      for (const listener of listeners) listener(event)
    },
  }
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  document.querySelectorAll('[data-test-background]').forEach((element) => element.remove())
  document.body.style.overflow = ''
})

describe('site header', () => {
  it('renders the linked brand and exact desktop category order', () => {
    render(<SiteHeader />)

    expect(screen.getByRole('link', { name: 'Corsair Cove Wiki' })).toHaveAttribute('href', '/')
    const desktopNavigation = screen.getByRole('navigation', { name: 'Primary wiki categories' })
    expect(within(desktopNavigation).getAllByRole('link').map((link) => link.textContent)).toEqual(
      expectedCategories,
    )
    expect(within(desktopNavigation).getAllByRole('link').map((link) => link.getAttribute('href')))
      .toEqual(categories.map((category) => `/${category.key}`))
  })

  it('advertises only the inert current locale when no equivalent translation exists', () => {
    render(<LocaleSwitcher />)

    expect(screen.getByText('EN')).toHaveAccessibleName('English, current language')
    expect(screen.queryByRole('link', { name: /English|Chinese|Japanese|German|French/i }))
      .not.toBeInTheDocument()
  })
})

describe('mobile navigation', () => {
  it('contains focus inside the modal and restores the toggle after Escape', async () => {
    const user = userEvent.setup()
    installDesktopMediaQuery()
    const background = document.createElement('main')
    background.dataset.testBackground = 'true'
    document.body.append(background)
    render(<SiteHeader />)

    const brand = screen.getByRole('link', { name: 'Corsair Cove Wiki' })
    const toggle = screen.getByRole('button', { name: 'Open navigation menu' })
    await user.click(toggle)

    const dialog = screen.getByRole('dialog', { name: 'Navigation menu' })
    const mobileNavigation = screen.getByRole('navigation', { name: 'Mobile wiki categories' })
    const links = within(mobileNavigation).getAllByRole('link')
    const close = within(dialog).getByRole('button', { name: 'Close navigation menu' })
    expect(links.map((link) => link.textContent)).toEqual(expectedCategories)
    expect(links.map((link) => link.getAttribute('href')))
      .toEqual(categories.map((category) => `/${category.key}`))
    expect(links[0]).toHaveFocus()
    expect(document.body).toHaveStyle({ overflow: 'hidden' })
    expect(background).toHaveAttribute('inert')
    expect(brand).toHaveAttribute('inert')
    expect(toggle).toHaveAttribute('inert')
    for (const control of document.querySelectorAll<HTMLElement>('a[href], button')) {
      if (!dialog.contains(control)) expect(control.closest('[inert]')).not.toBeNull()
    }

    links.at(-1)?.focus()
    await user.tab()
    expect(close).toHaveFocus()
    await user.tab({ shift: true })
    expect(links.at(-1)).toHaveFocus()

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('navigation', { name: 'Mobile wiki categories' }))
      .not.toBeInTheDocument()
    expect(toggle).toHaveFocus()
    expect(document.body.style.overflow).toBe('')
    expect(background).not.toHaveAttribute('inert')
    expect(brand).not.toHaveAttribute('inert')
    expect(toggle).not.toHaveAttribute('inert')
  })

  it('closes and releases the page when the desktop breakpoint becomes active', async () => {
    const user = userEvent.setup()
    const media = installDesktopMediaQuery()
    const background = document.createElement('main')
    background.dataset.testBackground = 'true'
    document.body.append(background)
    render(<MobileNavigation />)

    await user.click(screen.getByRole('button', { name: 'Open navigation menu' }))
    expect(document.body).toHaveStyle({ overflow: 'hidden' })
    expect(background).toHaveAttribute('inert')

    act(() => media.enterDesktop())

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Navigation menu' })).not.toBeInTheDocument()
    })
    expect(document.body.style.overflow).toBe('')
    expect(background).not.toHaveAttribute('inert')
  })
})

describe('site footer', () => {
  it('preserves the sitemap groups and derives a one-guide count from published records', () => {
    const draft: ShellArticleSummary = {
      ...publishedShellGuide,
      draft: true,
      path: '/guides/draft/' as ArticleRecord['path'],
    }
    render(<SiteFooter articles={[publishedShellGuide, draft]} />)

    expect(screen.getByRole('heading', { name: 'Wiki Navigation' })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Game Status' })).toBeVisible()
    expect(screen.queryByText(/active codes/i)).not.toBeInTheDocument()
    expect(screen.getByText('1 published guide')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Game Categories' })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Guides' })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Resources' })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Community' })).toBeVisible()
  })

  it('links categories canonically without exposing nonexistent legal or locale routes', () => {
    render(<SiteFooter articles={[publishedShellGuide]} />)

    const forbiddenHrefs = ['/privacy/', '/terms/', '/zh/', '/ja/', '/de/', '/fr/']
    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    expect(hrefs).not.toEqual(expect.arrayContaining(forbiddenHrefs))
    expect(hrefs).toEqual(expect.arrayContaining(
      categories.map((category) => `/${category.key}`),
    ))
    for (const category of categories) {
      expect(hrefs).not.toContain(`/wiki/${category.key}/`)
    }
    expect(screen.getByText('Privacy')).not.toHaveAttribute('href')
    expect(screen.getByText('Terms')).not.toHaveAttribute('href')
  })
})

describe('article cards', () => {
  it.each([
    ['update', false, false, '2026-08-23'],
    ['featured', true, true, null],
    ['standard', true, false, 'Updated 2026-08-23'],
  ] as const)(
    'renders the %s variant with its distinct semantic structure',
    (variant, hasImage, hasHeader, timeText) => {
      const { container } = render(<ArticleCard article={publishedGuide} variant={variant} />)

      const card = container.querySelector(`.article-card--${variant}`)
      expect(card).toBeInTheDocument()
      expect(within(container).getAllByRole('link')).toHaveLength(1)
      expect(container.querySelector('a a')).toBeNull()
      expect(within(card as HTMLElement).queryByRole('img'))[hasImage ? 'toBeInTheDocument' : 'toBeNull']()
      expect(within(card as HTMLElement).queryByRole('banner'))[hasHeader ? 'toBeInTheDocument' : 'toBeNull']()
      if (timeText) {
        expect(card?.querySelector('time')).toHaveTextContent(timeText)
      } else {
        expect(card?.querySelector('time')).toBeNull()
      }
    },
  )

  it('renders no link when an article is unpublished or has no href', () => {
    const { rerender } = render(
      <ArticleCard article={{ ...publishedGuide, draft: true }} variant="standard" />,
    )
    expect(screen.queryByRole('link')).not.toBeInTheDocument()

    const { path: _path, ...withoutPath } = publishedGuide
    rerender(<ArticleCard article={withoutPath} variant="standard" />)
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})

describe('category cards', () => {
  it('links the whole card to a canonical category route without nested links', () => {
    const { container } = render(
      <CategoryCard
        category={categories[0]}
        description="Begin with dependable settlement guidance."
        href="/guides/"
      />,
    )

    expect(screen.getByRole('link', { name: /Guides/i })).toHaveAttribute('href', '/guides')
    expect(container.querySelector('a a')).toBeNull()
  })

  it('renders an honest non-link card when no destination is available', () => {
    render(
      <CategoryCard category={categories[1]} description="Golden City reference material." />,
    )

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByText('Coming soon')).toBeVisible()
  })
})

describe('root shell', () => {
  it('exposes the completed wiki index through the shared footer', async () => {
    vi.stubEnv('CORSAIR_COVE_SHELL_ARTICLES', serializedShellArticles)
    const markup = renderToStaticMarkup(await RootLayout({ children: <p>Wiki page</p> }))
    document.open()
    document.write(`<!doctype html>${markup}`)
    document.close()

    const footer = document.querySelector('footer') as HTMLElement
    expect(within(footer).getByRole('link', { name: 'Wiki Index' })).toHaveAttribute('href', '/wiki')
    expect(within(footer).queryByText(/wiki index coming soon/i)).not.toBeInTheDocument()
    expect(within(footer).getByText('1 published guide')).toBeVisible()
  })

  it('orders skip link, header, main content, and footer', async () => {
    vi.stubEnv('CORSAIR_COVE_SHELL_ARTICLES', serializedShellArticles)
    const markup = renderToStaticMarkup(await RootLayout({ children: <p>Article body</p> }))
    document.open()
    document.write(`<!doctype html>${markup}`)
    document.close()

    const bodyChildren = Array.from(document.body.children)
    expect(bodyChildren.map((element) => element.tagName)).toEqual([
      'A',
      'HEADER',
      'ASIDE',
      'MAIN',
      'ASIDE',
      'FOOTER',
    ])
    expect(bodyChildren[0]).toHaveAttribute('href', '#main-content')
    expect(bodyChildren[2]).toHaveAttribute('data-ad-placement', 'top')
    expect(bodyChildren[3]).toHaveAttribute('id', 'main-content')
    expect(bodyChildren[3]).toHaveTextContent('Article body')
    expect(bodyChildren[4]).toHaveAttribute('data-ad-placement', 'bottom')
  })

  it('hydrates the server-rendered shell without recoverable errors', async () => {
    vi.stubEnv('CORSAIR_COVE_SHELL_ARTICLES', serializedShellArticles)
    const shell = await RootLayout({ children: <p>Hydrated article body</p> })
    const markup = renderToString(shell)
    document.open()
    document.write(`<!doctype html>${markup}`)
    document.close()

    const recoverableErrors: unknown[] = []
    let root: Root | undefined
    await act(async () => {
      root = hydrateRoot(document, shell, {
        onRecoverableError: (error) => recoverableErrors.push(error),
      })
    })

    expect(recoverableErrors).toEqual([])
    expect(document.querySelector('#main-content')).toHaveTextContent('Hydrated article body')

    await act(async () => root?.unmount())
  })
})
