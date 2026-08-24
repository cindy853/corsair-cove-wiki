import path from 'node:path'

import { expect, test, type Page } from '@playwright/test'

async function waitForVisualAssets(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    const nextPaint = () => new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    })
    const scrollStep = Math.max(1, Math.floor(window.innerHeight * 0.8))
    for (let y = 0; y < document.documentElement.scrollHeight; y += scrollStep) {
      window.scrollTo(0, y)
      await nextPaint()
    }
    window.scrollTo(0, 0)
  })
  await page.waitForFunction(() => Array.from(document.images).every((image) => image.complete))

  const brokenImages = await page.locator('img').evaluateAll((images) => images.flatMap((element) => {
    const image = element as HTMLImageElement
    return image.currentSrc && image.naturalWidth === 0 ? [image.currentSrc] : []
  }))
  expect(brokenImages).toEqual([])
}

const captures = [
  { height: 844, name: 'home-390.png', route: '/', width: 390 },
  { height: 1024, name: 'home-768.png', route: '/', width: 768 },
  { height: 1000, name: 'home-1440.png', route: '/', width: 1440 },
  { height: 1000, name: 'wiki-1440.png', route: '/wiki/', width: 1440 },
  { height: 844, name: 'article-390.png', route: '/guides/how-to-play/', width: 390 },
  { height: 1000, name: 'article-1440.png', route: '/guides/how-to-play/', width: 1440 },
] as const

for (const capture of captures) {
  test(`capture ${capture.name} after fonts and images settle`, async ({ page }) => {
    await page.setViewportSize({ height: capture.height, width: capture.width })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(capture.route)
    await waitForVisualAssets(page)
    await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })
    await page.screenshot({
      animations: 'disabled',
      fullPage: true,
      path: path.resolve('tests/e2e/screenshots', capture.name),
    })
  })
}
