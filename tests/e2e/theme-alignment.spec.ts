import { expect, test } from '@playwright/test'

type Rgb = Readonly<{ blue: number; green: number; red: number }>

function parseColor(color: string): Rgb {
  const value = color.trim()
  const hex = value.match(/^#([0-9a-f]{6})$/i)
  if (hex) {
    return {
      blue: Number.parseInt(hex[1].slice(4, 6), 16),
      green: Number.parseInt(hex[1].slice(2, 4), 16),
      red: Number.parseInt(hex[1].slice(0, 2), 16),
    }
  }

  const rgb = value.match(/^rgba?\(\s*(\d+)\s*[, ]\s*(\d+)\s*[, ]\s*(\d+)/i)
  if (!rgb) throw new Error(`Unsupported color value: ${color}`)

  return { blue: Number(rgb[3]), green: Number(rgb[2]), red: Number(rgb[1]) }
}

function relativeLuminance(color: string): number {
  const { blue, green, red } = parseColor(color)
  const linearize = (channel: number) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }

  return (0.2126 * linearize(red)) + (0.7152 * linearize(green)) + (0.0722 * linearize(blue))
}

function contrastRatio(foreground: string, background: string): number {
  const foregroundLuminance = relativeLuminance(foreground)
  const backgroundLuminance = relativeLuminance(background)
  return (Math.max(foregroundLuminance, backgroundLuminance) + 0.05)
    / (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
}

test('renders the approved dark neutral and orange semantic theme with accessible contrast', async ({ page }) => {
  await page.setViewportSize({ height: 1024, width: 768 })
  await page.goto('/')

  const theme = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement)
    const token = (name: string) => root.getPropertyValue(name).trim()
    const style = (selector: string) => getComputedStyle(document.querySelector(selector)!)

    return {
      accent: token('--color-accent'),
      accentContrast: token('--color-accent-contrast'),
      bodyBackground: getComputedStyle(document.body).backgroundColor,
      border: token('--color-border'),
      heading: token('--color-heading'),
      headingFamily: style('.home-page h1').fontFamily,
      headingTransform: style('.home-page h1').textTransform,
      headingWeight: Number(style('.home-page h1').fontWeight),
      heroBackground: style('.home-hero').backgroundColor,
      muted: token('--color-text-muted'),
      page: token('--color-page'),
      primaryButtonBackground: style('.ui-button-link--primary').backgroundColor,
      primaryButtonColor: style('.ui-button-link--primary').color,
      raised: token('--color-surface-raised'),
      surface: token('--color-surface'),
      text: token('--color-text'),
      tierColors: ['s', 'a', 'b', 'c', 'd'].map((tier) => token(`--color-tier-${tier}`)),
    }
  })

  expect(relativeLuminance(theme.page)).toBeLessThan(0.015)
  expect(relativeLuminance(theme.surface)).toBeLessThan(0.025)
  expect(relativeLuminance(theme.raised)).toBeLessThan(0.04)
  expect(relativeLuminance(theme.page)).toBeLessThan(relativeLuminance(theme.surface))
  expect(relativeLuminance(theme.surface)).toBeLessThan(relativeLuminance(theme.raised))
  expect(relativeLuminance(theme.raised)).toBeLessThan(relativeLuminance(theme.border))

  const accent = parseColor(theme.accent)
  expect(accent.red).toBeGreaterThan(accent.green * 1.7)
  expect(accent.green).toBeGreaterThan(accent.blue)

  for (const background of [theme.page, theme.surface, theme.raised]) {
    expect(contrastRatio(theme.heading, background)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(theme.text, background)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(theme.muted, background)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(theme.accent, background)).toBeGreaterThanOrEqual(4.5)
  }
  for (const tierColor of theme.tierColors) {
    expect(contrastRatio(tierColor, theme.raised)).toBeGreaterThanOrEqual(4.5)
  }
  expect(contrastRatio(theme.accentContrast, theme.accent)).toBeGreaterThanOrEqual(4.5)

  expect(parseColor(theme.bodyBackground)).toEqual(parseColor(theme.page))
  expect(parseColor(theme.heroBackground)).toEqual(parseColor(theme.raised))
  expect(parseColor(theme.primaryButtonBackground)).toEqual(parseColor(theme.accent))
  expect(parseColor(theme.primaryButtonColor)).toEqual(parseColor(theme.accentContrast))
  expect(theme.headingFamily).not.toMatch(/Georgia|Times/i)
  expect(theme.headingWeight).toBeGreaterThanOrEqual(700)
  expect(theme.headingTransform).toBe('uppercase')
})

test('uses compact uppercase sans-serif hierarchy for navigation, metadata, and controls', async ({ page }) => {
  await page.setViewportSize({ height: 1000, width: 1440 })
  await page.goto('/')

  const hierarchy = await page.evaluate(() => {
    const read = (selector: string) => {
      const style = getComputedStyle(document.querySelector(selector)!)
      return {
        family: style.fontFamily,
        letterSpacing: Number.parseFloat(style.letterSpacing),
        transform: style.textTransform,
        weight: Number(style.fontWeight),
      }
    }

    return {
      button: read('.ui-button-link'),
      eyebrow: read('.home-eyebrow'),
      metadata: read('.home-hero__release-review dt'),
      navigation: read('.site-header__navigation a'),
    }
  })

  for (const style of Object.values(hierarchy)) {
    expect(style.family).not.toMatch(/Georgia|Times/i)
    expect(style.letterSpacing).toBeGreaterThan(0)
    expect(style.transform).toBe('uppercase')
    expect(style.weight).toBeGreaterThanOrEqual(700)
  }
})
