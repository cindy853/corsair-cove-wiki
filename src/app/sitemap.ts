import type { MetadataRoute } from 'next'

import { categories } from '@/content/categories'
import { readShellArticleSummaries } from '@/content/shell-content'
import { getSiteOrigin } from '@/seo/metadata'

const STATIC_CRAWLABLE_PATHS = [
  '/',
  '/wiki/',
  ...categories.map((category) => `/${category.key}/`),
]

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
