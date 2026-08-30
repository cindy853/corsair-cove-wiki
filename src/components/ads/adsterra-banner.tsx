'use client'

import { useEffect, useRef } from 'react'

export type AdsterraBannerProps = Readonly<{
  environment: string | undefined
  placement: 'top' | 'bottom'
}>

type AdsterraOptions = {
  key: string
  format: 'iframe'
  height: number
  width: number
  params: Record<string, never>
}

type AdsterraUnit = Readonly<AdsterraOptions & { src: string }>

type AdsterraWindow = Window &
  typeof globalThis & {
    atOptions?: AdsterraOptions
  }

const MOBILE_QUERY = '(max-width: 47.999rem)'

const DESKTOP_UNIT: AdsterraUnit = {
  key: 'c6ac519b3dd54e48b3ffaf4010444d42',
  format: 'iframe',
  height: 90,
  width: 728,
  params: {},
  src: 'https://www.highrevenueformat.com/c6ac519b3dd54e48b3ffaf4010444d42/invoke.js',
}

const MOBILE_UNIT: AdsterraUnit = {
  key: '30d4c941dfb2de625b1b210e0cb8fc73',
  format: 'iframe',
  height: 50,
  width: 320,
  params: {},
  src: 'https://www.highrevenueformat.com/30d4c941dfb2de625b1b210e0cb8fc73/invoke.js',
}

export function AdsterraBanner({ environment, placement }: AdsterraBannerProps) {
  const slotRef = useRef<HTMLElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (environment !== 'production') return

    const slot = slotRef.current
    const frame = frameRef.current
    if (!slot || !frame) return

    const adWindow = window as AdsterraWindow
    const mediaQuery = window.matchMedia(MOBILE_QUERY)
    let activeOptions: AdsterraOptions | undefined

    const clear = () => {
      frame.replaceChildren()
      slot.removeAttribute('data-ad-active')
      slot.removeAttribute('data-ad-size')

      if (activeOptions && adWindow.atOptions === activeOptions) {
        delete adWindow.atOptions
      }
      activeOptions = undefined
    }

    const load = () => {
      clear()
      const { src, ...options } = mediaQuery.matches ? MOBILE_UNIT : DESKTOP_UNIT
      activeOptions = options
      adWindow.atOptions = options
      slot.dataset.adActive = 'true'
      slot.dataset.adSize = `${options.width}x${options.height}`

      const script = document.createElement('script')
      script.async = true
      script.src = src
      script.dataset.adsterraBanner = 'true'
      frame.append(script)
    }

    load()
    mediaQuery.addEventListener('change', load)

    return () => {
      mediaQuery.removeEventListener('change', load)
      clear()
    }
  }, [environment])

  return (
    <aside
      ref={slotRef}
      aria-label="Advertisement"
      className="site-ad-slot"
      data-ad-placement={placement}
    >
      <div ref={frameRef} className="site-ad-slot__frame" />
    </aside>
  )
}
