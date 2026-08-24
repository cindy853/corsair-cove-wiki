import { expect, test, type Locator, type Page } from '@playwright/test'

const CONTENT_ROUTES = ['/', '/wiki/', '/guides/how-to-play/'] as const

async function expectNoDocumentOverflow(page: Page) {
  const widths = await page.evaluate(() => ({
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }))
  expect(widths.scroll).toBeLessThanOrEqual(widths.client)
}

async function expectGridColumns(locator: Locator, count: number) {
  await expect(locator).toBeVisible()
  const columns = await locator.evaluate((element) => (
    getComputedStyle(element).gridTemplateColumns.split(' ').filter(Boolean).length
  ))
  expect(columns).toBe(count)
}

test.describe('320px minimum-width reflow', () => {
  test.use({ viewport: { height: 800, width: 320 } })

  for (const route of CONTENT_ROUTES) {
    test(`${route} reflows without horizontal document overflow at 320px`, async ({ page }) => {
      await page.goto(route)
      await expectNoDocumentOverflow(page)
    })
  }

  test('minimum-width navigation and article discovery remain functional', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeVisible()
    await expect(page.getByTestId('hero-action')).toHaveCount(3)

    await page.goto('/guides/how-to-play/')
    await expect(page.getByTestId('mobile-table-of-contents')).toBeVisible()
    const allGuides = page.getByRole('link', { name: 'All Guides' })
    await expect(allGuides).toHaveCount(1)
    await expect(allGuides).toHaveAttribute('href', '/wiki/')
  })
})

test.describe('200% zoom-equivalent reflow', () => {
  test.use({
    deviceScaleFactor: 2,
    viewport: { height: 450, width: 640 },
  })

  for (const route of CONTENT_ROUTES) {
    test(`${route} preserves reflow at a 640px CSS viewport backed by 1280 physical pixels`, async ({ page }) => {
      await page.goto(route)
      expect(await page.evaluate(() => ({
        devicePixelRatio: window.devicePixelRatio,
        innerWidth: window.innerWidth,
      }))).toEqual({ devicePixelRatio: 2, innerWidth: 640 })
      await expectNoDocumentOverflow(page)
    })
  }

  test('zoom-equivalent layout keeps navigation, hero actions, FAQ, and article TOC usable', async ({ page }) => {
    await page.goto('/')
    const toggle = page.getByRole('button', { name: 'Open navigation menu' })
    await toggle.click()
    await expect(page.getByRole('dialog', { name: 'Navigation menu' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(toggle).toBeFocused()
    await expect(page.getByTestId('hero-action')).toHaveCount(3)

    const faq = page.locator('.ui-faq-group details').first()
    await faq.locator('summary').click()
    await expect(faq).toHaveAttribute('open', '')

    await page.goto('/guides/how-to-play/')
    await expect(page.getByTestId('mobile-table-of-contents')).toBeVisible()
    await expect(page.locator('.article-layout__rail')).toBeHidden()
  })
})

test.describe('390px mobile acceptance', () => {
  test.use({ viewport: { height: 844, width: 390 } })

  test('mobile navigation opens by keyboard, traps focus, and restores focus with Escape', async ({ page }) => {
    await page.goto('/')
    const toggle = page.getByRole('button', { name: 'Open navigation menu' })

    await expect(toggle).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Primary wiki categories' })).toBeHidden()

    await toggle.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Navigation menu' })
    const mobileNavigation = page.getByRole('navigation', { name: 'Mobile wiki categories' })
    await expect(dialog).toBeVisible()
    await expect(mobileNavigation.getByRole('link', { name: 'Guides' })).toBeFocused()

    const close = dialog.getByRole('button', { name: 'Close navigation menu' })
    await close.focus()
    await page.keyboard.press('Shift+Tab')
    await expect(mobileNavigation.getByRole('link', { name: 'Updates' })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(close).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(toggle).toBeFocused()
  })

  for (const route of CONTENT_ROUTES) {
    test(`${route} has no horizontal document overflow`, async ({ page }) => {
      await page.goto(route)
      await expectNoDocumentOverflow(page)
    })
  }

  test('article uses the mobile TOC and keeps the desktop rail hidden', async ({ page }) => {
    await page.goto('/guides/how-to-play/')
    await expect(page.getByTestId('mobile-table-of-contents')).toBeVisible()
    await expect(page.locator('.article-layout__rail')).toBeHidden()
  })

  for (const route of CONTENT_ROUTES) {
    test(`${route} keeps every table inside a labelled horizontal scroll wrapper`, async ({ page }) => {
      await page.goto(route)
      const tables = page.locator('table')
      const count = await tables.count()

      for (let index = 0; index < count; index += 1) {
        const evidence = await tables.nth(index).evaluate((table) => {
          const wrapper = table.closest<HTMLElement>('.ui-data-table-scroll, .article-table-scroll')
          if (!wrapper) return null
          const rect = wrapper.getBoundingClientRect()
          return {
            ariaLabel: wrapper.getAttribute('aria-label'),
            overflowX: getComputedStyle(wrapper).overflowX,
            rectLeft: rect.left,
            rectRight: rect.right,
            role: wrapper.getAttribute('role'),
            tabIndex: wrapper.getAttribute('tabindex'),
            viewportWidth: document.documentElement.clientWidth,
          }
        })

        expect(evidence).not.toBeNull()
        expect(evidence?.role).toBe('region')
        expect(evidence?.ariaLabel).toMatch(/ table$/)
        expect(evidence?.tabIndex).toBe('0')
        expect(evidence?.overflowX).toBe('auto')
        expect(evidence?.rectLeft).toBeGreaterThanOrEqual(0)
        expect(evidence?.rectRight).toBeLessThanOrEqual(evidence!.viewportWidth)
      }
    })
  }
})

test.describe('768px tablet acceptance', () => {
  test.use({ viewport: { height: 1024, width: 768 } })

  for (const route of CONTENT_ROUTES) {
    test(`${route} has no horizontal document overflow`, async ({ page }) => {
      await page.goto(route)
      await expectNoDocumentOverflow(page)
    })
  }

  test('approved homepage and wiki card families use two columns', async ({ page }) => {
    await page.goto('/')
    await expectGridColumns(page.locator('.home-category-grid'), 2)

    await page.goto('/wiki/')
    await expectGridColumns(page.locator('.wiki-category-grid'), 2)
    await expectGridColumns(page.locator('.wiki-explore-grid'), 2)
  })
})

for (const width of [1024, 1032]) {
  test(`article rail fits and stays sticky at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ height: 900, width })
    await page.goto('/guides/how-to-play/')

    const initial = await page.evaluate(() => {
      const layout = document.querySelector<HTMLElement>('.article-layout')!
      const main = document.querySelector<HTMLElement>('.article-layout__main')!
      const rail = document.querySelector<HTMLElement>('.article-layout__rail')!
      const sticky = document.querySelector<HTMLElement>('.article-layout__rail-sticky')!
      const layoutRect = layout.getBoundingClientRect()
      const mainRect = main.getBoundingClientRect()
      const railRect = rail.getBoundingClientRect()
      const stickyRect = sticky.getBoundingClientRect()

      return {
        documentClientWidth: document.documentElement.clientWidth,
        documentScrollWidth: document.documentElement.scrollWidth,
        layoutClientWidth: layout.clientWidth,
        layoutHeight: layoutRect.height,
        layoutScrollWidth: layout.scrollWidth,
        layoutTop: layoutRect.top + window.scrollY,
        mainWidth: mainRect.width,
        railHeight: railRect.height,
        railTop: railRect.top,
        railWidth: railRect.width,
        stickyPosition: getComputedStyle(sticky).position,
        stickyTop: stickyRect.top,
        stickyTopOffset: Number.parseFloat(getComputedStyle(sticky).top),
      }
    })

    expect(initial.documentScrollWidth).toBeLessThanOrEqual(initial.documentClientWidth)
    expect(initial.layoutScrollWidth).toBeLessThanOrEqual(initial.layoutClientWidth)
    expect(initial.mainWidth).toBeGreaterThanOrEqual(680)
    expect(initial.mainWidth).toBeLessThanOrEqual(760)
    expect(initial.railWidth).toBeGreaterThanOrEqual(280)
    expect(initial.railWidth).toBeLessThanOrEqual(320)
    expect(Math.abs(initial.railHeight - initial.layoutHeight)).toBeLessThanOrEqual(1)
    expect(initial.stickyPosition).toBe('sticky')
    expect(Math.abs(initial.stickyTop - initial.railTop)).toBeLessThanOrEqual(1)

    await page.evaluate((layoutTop) => window.scrollTo(0, layoutTop + 600), initial.layoutTop)
    await expect.poll(async () => page.evaluate(() => (
      document.querySelector<HTMLElement>('.article-layout__rail-sticky')!.getBoundingClientRect().top
    ))).toBeCloseTo(initial.stickyTopOffset, 0)
  })
}

test.describe('1440px desktop acceptance', () => {
  test.use({ viewport: { height: 1000, width: 1440 } })

  test('desktop navigation replaces the mobile toggle', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('navigation', { name: 'Primary wiki categories' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeHidden()
  })

  for (const route of CONTENT_ROUTES) {
    test(`${route} has no horizontal document overflow`, async ({ page }) => {
      await page.goto(route)
      await expectNoDocumentOverflow(page)
    })
  }

  test('eligible homepage and wiki grids use three columns', async ({ page }) => {
    await page.goto('/')
    await expectGridColumns(page.locator('.home-category-grid'), 3)
    await expectGridColumns(page.locator('.home-entity-grid'), 3)

    await page.goto('/wiki/')
    await expectGridColumns(page.locator('.wiki-category-grid'), 3)
    await expectGridColumns(page.locator('.wiki-explore-grid'), 3)
  })

  test('article exposes the sticky desktop rail and hides the mobile TOC', async ({ page }) => {
    await page.goto('/guides/how-to-play/')
    const rail = page.locator('.article-layout__rail')
    const sticky = page.locator('.article-layout__rail-sticky')

    await expect(rail).toBeVisible()
    await expect(page.getByTestId('mobile-table-of-contents')).toBeHidden()
    expect(await sticky.evaluate((element) => getComputedStyle(element).position)).toBe('sticky')
  })
})
