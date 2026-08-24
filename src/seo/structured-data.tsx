import type { StaticArticleRecord } from '@/content/article-content'
import { categories } from '@/content/categories'

import { getSiteOrigin } from './metadata'

type WebSiteJsonLdProps = Readonly<{
  description: string
}>

type ArticleJsonLdProps = Readonly<{
  article: Pick<StaticArticleRecord,
    'category' | 'description' | 'image' | 'imageAlt' | 'path' | 'publishedAt' | 'title' | 'updatedAt'>
}>

type BreadcrumbListJsonLdProps = Readonly<{
  currentName: string
  currentPath: '/guides/how-to-play/'
}>

function JsonLd({ value }: Readonly<{ value: unknown }>) {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(value).replace(/</g, '\\u003c'),
      }}
      type="application/ld+json"
    />
  )
}

function fanWikiOrganization(origin: URL) {
  return {
    '@id': new URL('/#organization', origin).toString(),
    '@type': 'Organization',
    description: 'Fan-made community reference for Corsair Cove.',
    logo: {
      '@type': 'ImageObject',
      url: new URL('/images/logo/corsair-cove-wiki-mark.png', origin).toString(),
    },
    name: 'Corsair Cove Wiki',
    url: origin.toString(),
  }
}

export function WebSiteJsonLd({ description }: WebSiteJsonLdProps) {
  const origin = getSiteOrigin()
  return <JsonLd value={{
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    description,
    name: 'Corsair Cove Wiki',
    publisher: fanWikiOrganization(origin),
    url: origin.toString(),
  }} />
}

export function ArticleJsonLd({ article }: ArticleJsonLdProps) {
  const origin = getSiteOrigin()
  const category = categories.find((candidate) => candidate.key === article.category)
  return <JsonLd value={{
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    articleSection: category?.name ?? article.category,
    dateModified: article.updatedAt,
    datePublished: article.publishedAt,
    description: article.description,
    headline: article.title,
    image: {
      '@type': 'ImageObject',
      caption: article.imageAlt,
      url: new URL(article.image, origin).toString(),
    },
    mainEntityOfPage: new URL(article.path, origin).toString(),
    publisher: fanWikiOrganization(origin),
  }} />
}

export function BreadcrumbListJsonLd({ currentName, currentPath }: BreadcrumbListJsonLdProps) {
  const origin = getSiteOrigin()
  return <JsonLd value={{
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        item: origin.toString(),
        name: 'Home',
        position: 1,
      },
      {
        '@type': 'ListItem',
        item: new URL('/wiki/#guides', origin).toString(),
        name: 'Guides',
        position: 2,
      },
      {
        '@type': 'ListItem',
        item: new URL(currentPath, origin).toString(),
        name: currentName,
        position: 3,
      },
    ],
  }} />
}
