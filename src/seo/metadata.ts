import type { Metadata } from 'next'

import type { StaticArticleRecord } from '@/content/article-content'

export type CanonicalLocalPath = '/' | `/${string}/`

export interface PageSeoInput {
  description: string
  image: Readonly<{ alt: string; url: string }>
  path: CanonicalLocalPath
  title: string
  type: 'article' | 'website'
}

const LOCAL_SITE_ORIGIN = 'http://localhost:3000/'
const CANONICAL_LOCAL_PATH = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)+$/

function canonicalLocalPath(value: string): CanonicalLocalPath {
  if (value === '/' || CANONICAL_LOCAL_PATH.test(value)) return value as CanonicalLocalPath
  throw new Error(`Article path must be a canonical local path: ${value}`)
}

export const homeSeoInput: PageSeoInput = {
  description: 'The main Corsair Cove Wiki hub for practical game guides covering buildings, population, resources, trading, exploration, and the Golden City.',
  image: {
    alt: 'A pirate haven built across a tropical cove with cliffs and waterfalls',
    url: '/images/hero/steam-page-background.png',
  },
  path: '/',
  title: 'Corsair Cove Wiki — Guides, Buildings & Exploration',
  type: 'website',
}

export const wikiSeoInput: PageSeoInput = {
  description: 'Browse the Corsair Cove Wiki index of guide articles and game-system categories, including buildings, population, resources, trading, and exploration.',
  image: {
    alt: 'A pirate haven built across a tropical cove with cliffs and waterfalls',
    url: '/images/hero/steam-page-background.png',
  },
  path: '/wiki/',
  title: 'Wiki Index — Corsair Cove Guides & Game Systems',
  type: 'website',
}

export function resolveSiteOrigin(value: string | undefined, environment: string | undefined): URL {
  const configured = value?.trim()
  if (!configured) {
    if (environment === 'production') {
      throw new Error('NEXT_PUBLIC_SITE_URL is required for production builds.')
    }
    return new URL(LOCAL_SITE_ORIGIN)
  }

  let url: URL
  try {
    url = new URL(configured)
  } catch (error) {
    throw new Error('NEXT_PUBLIC_SITE_URL must be a valid http(s) origin.', { cause: error })
  }

  const isHttp = url.protocol === 'http:' || url.protocol === 'https:'
  const isOriginOnly = url.pathname === '/' && !url.search && !url.hash
    && !url.username && !url.password
  if (!isHttp || !isOriginOnly) {
    throw new Error('NEXT_PUBLIC_SITE_URL must be an http(s) origin without a path, credentials, query, or hash.')
  }

  return new URL(url.origin)
}

export function getSiteOrigin(): URL {
  return resolveSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL, process.env.NODE_ENV)
}

export function buildPageMetadata(input: PageSeoInput): Metadata {
  return {
    alternates: {
      canonical: input.path,
    },
    description: input.description,
    openGraph: {
      description: input.description,
      images: [{
        alt: input.image.alt,
        url: input.image.url,
      }],
      locale: 'en_US',
      siteName: 'Corsair Cove Wiki',
      title: input.title,
      type: input.type,
      url: input.path,
    },
    title: input.title,
  }
}

export function buildArticleSeoInput(article: StaticArticleRecord): PageSeoInput {
  return {
    description: article.seo?.description ?? article.description,
    image: { alt: article.imageAlt, url: article.image },
    path: canonicalLocalPath(article.path),
    title: article.seo?.title ?? article.title,
    type: 'article',
  }
}
