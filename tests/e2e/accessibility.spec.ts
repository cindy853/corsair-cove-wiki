import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const CONTENT_ROUTES = ['/', '/wiki/', '/guides/how-to-play/'] as const

for (const route of CONTENT_ROUTES) {
  test(`${route} has no serious or critical axe violations`, async ({ page }) => {
    await page.goto(route)
    const results = await new AxeBuilder({ page }).analyze()
    const blockingViolations = results.violations.filter(({ impact }) => (
      impact === 'serious' || impact === 'critical'
    ))

    expect(blockingViolations).toEqual([])
  })

  test(`${route} has one H1, a logical shell, and a working keyboard skip link`, async ({ page }) => {
    await page.goto(route)

    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page.getByRole('banner')).toHaveCount(1)
    await expect(page.getByRole('main')).toHaveCount(1)
    await expect(page.getByRole('contentinfo')).toHaveCount(1)

    await page.keyboard.press('Tab')
    const skipLink = page.getByRole('link', { name: 'Skip to main content' })
    await expect(skipLink).toBeFocused()
    const focusEvidence = await skipLink.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        outlineStyle: style.outlineStyle,
        outlineWidth: Number.parseFloat(style.outlineWidth),
        top: element.getBoundingClientRect().top,
      }
    })
    expect(focusEvidence.outlineStyle).not.toBe('none')
    expect(focusEvidence.outlineWidth).toBeGreaterThanOrEqual(1)
    expect(focusEvidence.top).toBeGreaterThanOrEqual(0)

    await page.keyboard.press('Enter')
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#main-content')
    await expect(page.locator('main#main-content')).toBeFocused()
  })

  test(`${route} gives every image an explicit text alternative decision`, async ({ page }) => {
    await page.goto(route)
    const invalidImages = await page.locator('img').evaluateAll((images) => images.flatMap((image) => {
      const alt = image.getAttribute('alt')
      const decorativeIsHidden = alt === '' && image.getAttribute('aria-hidden') === 'true'
      return alt === null || (alt === '' && !decorativeIsHidden)
        ? [{ alt, src: image.getAttribute('src') }]
        : []
    }))

    expect(invalidImages).toEqual([])
  })
}

test('404 uses one shared main landmark and has no serious or critical axe violations', async ({ page }) => {
  const response = await page.goto('/this-route-does-not-exist/')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('main')).toHaveCount(1)
  await expect(page.locator('#main-content')).toHaveCount(1)
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()

  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations.filter(({ impact }) => (
    impact === 'serious' || impact === 'critical'
  ))).toEqual([])
})

test.describe('keyboard disclosure paths at 390px', () => {
  test.use({ viewport: { height: 844, width: 390 } })

  test('mobile navigation opens, contains focus, and closes with Escape', async ({ page }) => {
    await page.goto('/')
    const toggle = page.getByRole('button', { name: 'Open navigation menu' })
    await toggle.focus()
    await page.keyboard.press('Enter')

    const dialog = page.getByRole('dialog', { name: 'Navigation menu' })
    await expect(dialog).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Mobile wiki categories' }).getByRole('link').first()).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(toggle).toBeFocused()
  })

  test('FAQ summaries respond to Enter and Space', async ({ page }) => {
    await page.goto('/')
    const disclosure = page.locator('.ui-faq-group details').first()
    const summary = disclosure.locator('summary')

    await summary.focus()
    await page.keyboard.press('Enter')
    await expect(disclosure).toHaveAttribute('open', '')
    await page.keyboard.press('Space')
    await expect(disclosure).not.toHaveAttribute('open', '')
  })

  test('mobile article TOC responds to Space and Enter', async ({ page }) => {
    await page.goto('/guides/how-to-play/')
    const toc = page.getByTestId('mobile-table-of-contents')
    const summary = toc.locator('summary')

    await expect(toc).toHaveAttribute('open', '')
    await summary.focus()
    await page.keyboard.press('Space')
    await expect(toc).not.toHaveAttribute('open', '')
    await page.keyboard.press('Enter')
    await expect(toc).toHaveAttribute('open', '')
  })
})

for (const route of CONTENT_ROUTES) {
  test(`${route} tables expose captions, column headers, and labelled focusable wrappers`, async ({ page }) => {
    await page.setViewportSize({ height: 844, width: 390 })
    await page.goto(route)
    const tables = page.locator('table')
    const count = await tables.count()

    for (let index = 0; index < count; index += 1) {
      const table = tables.nth(index)
      await expect(table.locator('caption')).toHaveCount(1)
      expect((await table.locator('caption').innerText()).trim()).not.toBe('')

      const headers = table.locator('thead th')
      expect(await headers.count()).toBeGreaterThan(0)
      for (let headerIndex = 0; headerIndex < await headers.count(); headerIndex += 1) {
        await expect(headers.nth(headerIndex)).toHaveAttribute('scope', 'col')
      }

      const wrapper = table.locator('xpath=ancestor::*[@role="region"][1]')
      await expect(wrapper).toHaveCount(1)
      await expect(wrapper).toHaveAttribute('aria-label', / table$/)
      await expect(wrapper).toHaveAttribute('tabindex', '0')
      expect(await wrapper.evaluate((element) => getComputedStyle(element).overflowX)).toBe('auto')
    }
  })
}

test('reduced-motion preference suppresses animated transitions and smooth scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const evidence = await page.locator('.ui-button-link').first().evaluate((element) => {
    const durationToMilliseconds = (duration: string) => duration.endsWith('ms')
      ? Number.parseFloat(duration)
      : Number.parseFloat(duration) * 1000
    const style = getComputedStyle(element)
    return {
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      transitionDurations: style.transitionDuration.split(',').map((duration) => (
        durationToMilliseconds(duration.trim())
      )),
    }
  })

  expect(evidence.scrollBehavior).toBe('auto')
  expect(Math.max(...evidence.transitionDurations)).toBeLessThanOrEqual(0.01)
})
