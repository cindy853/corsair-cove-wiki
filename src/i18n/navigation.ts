import { isEnabledLocale, type EnabledLocale } from '@/content/locales'
import type { ArticleRecord } from '@/content/load-content'

export type { EnabledLocale } from '@/content/locales'

/** A site-relative path with exactly one leading and trailing slash. */
export type CanonicalPath = `/${string}/`

/** A link to an existing published equivalent in an enabled locale. */
export type LocaleLink = Readonly<{
  locale: EnabledLocale
  label: string
  nativeLabel: string
  path: CanonicalPath
}>

const canonicalPathPattern = /^\/(?:[^/?#]+\/)*$/

function assertCanonicalPath(path: string): asserts path is CanonicalPath {
  if (!canonicalPathPattern.test(path)) {
    throw new Error('Expected a canonical path with one leading and trailing slash.')
  }
}

function assertEnabledLocale(locale: unknown): asserts locale is EnabledLocale {
  if (!isEnabledLocale(locale)) {
    throw new Error('Expected an enabled locale.')
  }
}

export function localizePath(path: CanonicalPath, locale: EnabledLocale): CanonicalPath {
  assertCanonicalPath(path)
  assertEnabledLocale(locale)

  return locale === 'en' ? path : `/${locale}${path}` as CanonicalPath
}

export function getAvailableTranslations(article: ArticleRecord): LocaleLink[] {
  assertCanonicalPath(article.path)

  // V1 has one published English record. A locale is not a translation until
  // its corresponding published record exists, so the registry alone produces
  // no links and the current article is never returned as its own translation.
  return []
}
