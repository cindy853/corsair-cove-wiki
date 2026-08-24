import createMDX from '@next/mdx'
import type { NextConfig } from 'next'

import { getPublishedArticles } from './src/content/load-content'

const withMDX = createMDX({})

export default async function createNextConfig(): Promise<NextConfig> {
  const publishedArticles = await getPublishedArticles('en')
  const shellArticles = publishedArticles.map((article) => ({
    category: article.category,
    description: article.description,
    draft: article.draft,
    featured: article.featured,
    image: article.image,
    imageAlt: article.imageAlt,
    path: article.path,
    publishedAt: article.publishedAt,
    title: article.title,
    updatedAt: article.updatedAt,
  }))

  return withMDX({
    env: {
      CORSAIR_COVE_ARTICLES: JSON.stringify(publishedArticles, (key, value) => (
        key === 'sourcePath' ? undefined : value
      )),
      CORSAIR_COVE_SHELL_ARTICLES: JSON.stringify(shellArticles),
    },
    pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
    trailingSlash: true,
  })
}
