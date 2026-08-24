import type { MetadataRoute } from 'next'

import { readShellArticleSummaries } from '@/content/shell-content'
import { getSiteOrigin } from '@/seo/metadata'

const STATIC_CRAWLABLE_PATHS = ['/', '/wiki/'] as const

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteOrigin()
  const paths = [
    ...STATIC_CRAWLABLE_PATHS,
    ...readShellArticleSummaries().map((article) => article.path),
  ]
  return [...new Set(paths)].map((path) => ({
    url: new URL(path, origin).toString(),
  }))
}
