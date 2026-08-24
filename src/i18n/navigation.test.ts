import { describe, expect, expectTypeOf, it } from 'vitest'

import { localeRegistry } from '@/content/locales'
import { getArticle } from '@/content/load-content'

import {
  getAvailableTranslations,
  localizePath,
  type CanonicalPath,
  type EnabledLocale,
} from './navigation'

describe('locale registry', () => {
  it('registers the supported locales in the approved order', () => {
    expect(localeRegistry.map((locale) => locale.code)).toEqual(['en', 'zh', 'ja', 'de', 'fr'])
  })

  it('enables English only in V1', () => {
    expect(localeRegistry.filter((locale) => locale.enabled).map((locale) => locale.code)).toEqual(['en'])
  })
})

describe('localizePath', () => {
  it('accepts only English at the type boundary in V1', () => {
    expectTypeOf<EnabledLocale>().toEqualTypeOf<'en'>()
  })

  it('keeps the English how-to-play path unprefixed', () => {
    expect(localizePath('/guides/how-to-play/', 'en')).toBe('/guides/how-to-play/')
  })

  it('rejects an unenabled locale at the runtime boundary', () => {
    expect(() => localizePath('/guides/how-to-play/', 'zh' as unknown as EnabledLocale)).toThrow(/enabled locale/i)
  })

  it.each([
    '/guides/how-to-play',
    'guides/how-to-play/',
    '//guides/how-to-play/',
    '/guides/how-to-play//',
    '/guides/how-to-play/?tab=controls',
    '/guides/how-to-play/#controls',
    'https://example.com/guides/how-to-play/',
  ])('rejects a non-canonical runtime path: %s', (path) => {
    expect(() => localizePath(path as CanonicalPath, 'en')).toThrow(/canonical path/i)
  })
})

describe('getAvailableTranslations', () => {
  it('does not create a self-link when no published translation exists', async () => {
    const howToPlayArticle = await getArticle('en', 'guides', 'how-to-play')

    expect(howToPlayArticle).not.toBeNull()
    expect(getAvailableTranslations(howToPlayArticle!)).toEqual([])
  })
})
