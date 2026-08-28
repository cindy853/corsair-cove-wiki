import { expect, test, type Page } from '@playwright/test'

const CONTENT_ROUTES = ['/', '/wiki/', '/guides/how-to-play/'] as const
const CATEGORY_ROUTES = [
  ['/guides/', 'featured-guides'],
  ['/golden-city/', 'golden-city'],
  ['/population/', 'population'],
  ['/resources/', 'resources'],
  ['/buildings/', 'buildings'],
  ['/trading/', 'trading'],
  ['/exploration/', 'category-explorer'],
  ['/updates/', 'latest-updates'],
] as const
const DISABLED_LOCALES = ['/zh/', '/ja/', '/de/', '/fr/'] as const

type BrowserErrors = Readonly<{
  consoleErrors: string[]
  pageErrors: string[]
}>

function observeBrowserErrors(page: Page): BrowserErrors {
  const consoleErrors: string[] = []
  const pageErrors: string[] = []

  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  page.on('pageerror', (error) => pageErrors.push(error.message))

  return { consoleErrors, pageErrors }
}

for (const [route, module] of CATEGORY_ROUTES) {
  test(`${route} renders one hidden page heading and its existing homepage section`, async ({ page }) => {
    const response = await page.goto(route)

    expect(response?.status()).toBe(200)
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.locator('main#main-content')).toBeVisible()
    await expect(page.getByRole('contentinfo')).toBeVisible()
    const moduleSection = page.locator(`[data-module="${module}"]`)
    await expect(moduleSection).toHaveCount(1)
    await expect(moduleSection).toHaveCSS('border-top-width', '0px')
    const pageHeading = page.getByRole('heading', { level: 1 })
    await expect(pageHeading).toHaveCount(1)
    await expect(pageHeading).toHaveClass(/visually-hidden/)
  })
}

for (const route of CONTENT_ROUTES) {
  test(`${route} renders the shared shell without browser errors`, async ({ page }) => {
    const errors = observeBrowserErrors(page)
    const response = await page.goto(route)

    expect(response?.status()).toBe(200)
    await expect(page.locator('main#main-content')).toBeVisible()
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('contentinfo')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    expect(errors.consoleErrors).toEqual([])
    expect(errors.pageErrors).toEqual([])
  })

  test(`${route} has a canonical URL and only resolving local links`, async ({ baseURL, context, page, request }) => {
    await page.goto(route)
    const expectedCanonical = new URL(route, 'http://localhost:3000').toString()
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', expectedCanonical)

    const hrefs = await page.locator('a[href]').evaluateAll((anchors) => (
      [...new Set(anchors.map((anchor) => anchor.getAttribute('href')).filter(Boolean))] as string[]
    ))
    const localOrigin = new URL(baseURL!).origin

    for (const href of hrefs) {
      const target = new URL(href, page.url())
      if (target.origin !== localOrigin) continue

      const response = await request.get(`${target.pathname}${target.search}`, { maxRedirects: 0 })
      expect(response.status(), `${href} should resolve without a redirect`).toBe(200)

      if (target.hash) {
        const auditPage = await context.newPage()
        await auditPage.goto(`${target.pathname}${target.search}`)
        const id = decodeURIComponent(target.hash.slice(1))
        const anchorExists = await auditPage.evaluate((targetId) => Boolean(document.getElementById(targetId)), id)
        expect(anchorExists, `${href} should name a rendered anchor`).toBe(true)
        await auditPage.close()
      }
    }
  })
}

test('non-canonical content paths redirect to their trailing-slash URL', async ({ request }) => {
  for (const [source, canonical] of [
    ['/wiki', '/wiki/'],
    ['/guides/how-to-play', '/guides/how-to-play/'],
  ] as const) {
    const response = await request.get(source, { maxRedirects: 0 })
    expect(response.status(), source).toBe(308)
    expect(new URL(response.headers().location, 'http://127.0.0.1:3000').pathname).toBe(canonical)
  }
})

test('disabled locale prefixes and unknown routes are genuine 404s and absent from navigation', async ({ page, request }) => {
  await page.goto('/')
  const navigationHrefs = await page.locator('header nav a, footer a').evaluateAll((anchors) => (
    anchors.map((anchor) => anchor.getAttribute('href') ?? '')
  ))

  for (const route of DISABLED_LOCALES) {
    const response = await request.get(route, { maxRedirects: 0 })
    expect(response.status(), route).toBe(404)
    expect(navigationHrefs.some((href) => href.startsWith(route)), `${route} should be absent from navigation`).toBe(false)
  }

  const unknown = await request.get('/this-route-does-not-exist/', { maxRedirects: 0 })
  expect(unknown.status()).toBe(404)
})

test('homepage keeps the approved 15-module editorial sequence', async ({ page }) => {
  await page.goto('/')
  const modules = await page.getByTestId('home-module').evaluateAll((elements) => (
    elements.map((element) => element.getAttribute('data-module'))
  ))
  expect(modules).toEqual([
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
  ])
})

test('robots and sitemap expose exactly the production content routes', async ({ request }) => {
  const robots = await request.get('/robots.txt')
  expect(robots.status()).toBe(200)
  expect((await robots.text()).replace(/\r\n/g, '\n').trim()).toBe([
    'User-Agent: *',
    'Allow: /',
    '',
    'Sitemap: http://localhost:3000/sitemap.xml',
  ].join('\n'))

  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.status()).toBe(200)
  const locations = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
  expect(locations).toEqual([
    'http://localhost:3000/',
    'http://localhost:3000/wiki/',
    'http://localhost:3000/guides/',
    'http://localhost:3000/golden-city/',
    'http://localhost:3000/population/',
    'http://localhost:3000/resources/',
    'http://localhost:3000/buildings/',
    'http://localhost:3000/trading/',
    'http://localhost:3000/exploration/',
    'http://localhost:3000/updates/',
    'http://localhost:3000/guides/how-to-play/',
  ])
})
