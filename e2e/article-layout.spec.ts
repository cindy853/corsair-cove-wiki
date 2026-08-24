import { expect, test } from '@playwright/test'

test.use({ channel: process.env.CORSAIR_COVE_E2E_CHANNEL })

for (const width of [1024, 1032]) {
  test(`article rail fits and stays sticky at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ height: 900, width })
    await page.goto('http://localhost:3000/guides/how-to-play/')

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
