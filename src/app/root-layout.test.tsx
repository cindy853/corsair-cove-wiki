import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import RootLayout from './layout'

afterEach(() => vi.unstubAllEnvs())

describe('RootLayout', () => {
  it('declares English and exposes the content landmark', async () => {
    vi.stubEnv('CORSAIR_COVE_SHELL_ARTICLES', JSON.stringify([{
      category: 'guides',
      draft: false,
      path: '/guides/how-to-play/',
      title: 'Corsair Cove Beginner Guide: How to Play',
    }]))
    const markup = renderToStaticMarkup(await RootLayout({ children: <p>Content</p> }))
    document.open()
    document.write(`<!doctype html>${markup}`)
    document.close()

    expect(document.documentElement.lang).toBe('en')
    expect(document.querySelector('#main-content')).toBeInTheDocument()
  })
})
