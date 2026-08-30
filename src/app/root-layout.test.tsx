import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import RootLayout, { ProductionGoogleAnalytics } from './layout'

afterEach(() => vi.unstubAllEnvs())

describe('RootLayout', () => {
  const shellArticles = JSON.stringify([{
    category: 'guides',
    draft: false,
    path: '/guides/how-to-play/',
    title: 'Corsair Cove Beginner Guide: How to Play',
  }])

  it('declares English and exposes the content landmark', async () => {
    vi.stubEnv('CORSAIR_COVE_SHELL_ARTICLES', shellArticles)
    const markup = renderToStaticMarkup(await RootLayout({ children: <p>Content</p> }))
    document.open()
    document.write(`<!doctype html>${markup}`)
    document.close()

    expect(document.documentElement.lang).toBe('en')
    expect(document.querySelector('#main-content')).toBeInTheDocument()
  })

  it('loads GA4 with the approved measurement ID in production only', async () => {
    const productionAnalytics = ProductionGoogleAnalytics({ environment: 'production' })
    const developmentAnalytics = ProductionGoogleAnalytics({ environment: 'development' })

    expect(productionAnalytics).not.toBeNull()
    expect(productionAnalytics?.props).toMatchObject({ gaId: 'G-VP33TTKRD3' })
    expect(developmentAnalytics).toBeNull()
  })
})
