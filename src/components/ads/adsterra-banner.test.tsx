import { act, cleanup, render, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AdsterraBanner } from './adsterra-banner'

const DESKTOP_SRC =
  'https://www.highrevenueformat.com/c6ac519b3dd54e48b3ffaf4010444d42/invoke.js'
const MOBILE_SRC =
  'https://www.highrevenueformat.com/30d4c941dfb2de625b1b210e0cb8fc73/invoke.js'

type AdWindow = Window & {
  atOptions?: {
    key: string
    format: string
    height: number
    width: number
    params: Record<string, never>
  }
}

function installMatchMedia(initialMatches: boolean) {
  let matches = initialMatches
  const listeners = new Set<(event: MediaQueryListEvent) => void>()
  const mediaQuery = {
    get matches() {
      return matches
    },
    media: '(max-width: 47.999rem)',
    onchange: null,
    addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) =>
      listeners.add(listener),
    removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) =>
      listeners.delete(listener),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as MediaQueryList

  vi.stubGlobal('matchMedia', vi.fn(() => mediaQuery))

  return {
    setMatches(nextMatches: boolean) {
      matches = nextMatches
      const event = { matches, media: mediaQuery.media } as MediaQueryListEvent
      act(() => listeners.forEach((listener) => listener(event)))
    },
  }
}

afterEach(() => {
  cleanup()
  delete (window as AdWindow).atOptions
  vi.unstubAllGlobals()
})

describe('AdsterraBanner', () => {
  it('does not load an advertising script outside production', () => {
    installMatchMedia(false)
    const { container } = render(<AdsterraBanner environment="development" placement="top" />)

    expect(container.querySelector('script')).toBeNull()
    expect((window as AdWindow).atOptions).toBeUndefined()
  })

  it('loads the desktop banner after mounting in production', async () => {
    installMatchMedia(false)
    const { container } = render(<AdsterraBanner environment="production" placement="top" />)

    await waitFor(() => expect(container.querySelector('script')).toHaveAttribute('src', DESKTOP_SRC))
    expect((window as AdWindow).atOptions).toEqual({
      key: 'c6ac519b3dd54e48b3ffaf4010444d42',
      format: 'iframe',
      height: 90,
      width: 728,
      params: {},
    })
  })

  it('loads only the mobile banner on a mobile viewport', async () => {
    installMatchMedia(true)
    const { container } = render(<AdsterraBanner environment="production" placement="bottom" />)

    await waitFor(() => expect(container.querySelectorAll('script')).toHaveLength(1))
    expect(container.querySelector('script')).toHaveAttribute('src', MOBILE_SRC)
    expect((window as AdWindow).atOptions).toMatchObject({
      key: '30d4c941dfb2de625b1b210e0cb8fc73',
      height: 50,
      width: 320,
    })
  })

  it('replaces generated content at a breakpoint change and cleans up on unmount', async () => {
    const viewport = installMatchMedia(false)
    const { container, unmount } = render(
      <AdsterraBanner environment="production" placement="top" />,
    )

    await waitFor(() => expect(container.querySelector('script')).toHaveAttribute('src', DESKTOP_SRC))
    container.querySelector('.site-ad-slot__frame')?.append(document.createElement('iframe'))

    viewport.setMatches(true)

    await waitFor(() => expect(container.querySelectorAll('script')).toHaveLength(1))
    expect(container.querySelector('script')).toHaveAttribute('src', MOBILE_SRC)
    expect(container.querySelector('iframe')).toBeNull()

    unmount()
    expect((window as AdWindow).atOptions).toBeUndefined()
  })
})
