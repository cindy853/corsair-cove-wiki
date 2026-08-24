import { buildHeadingTree, extractHeadings } from './heading-tree'
import type { ArticleRecord } from './load-content'
import { articleFrontmatterSchema } from './schema'
import { validateArticleMdx } from './mdx-pipeline'

export type StaticArticleRecord = Omit<ArticleRecord, 'sourcePath'>

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function readStaticArticle(value: unknown): StaticArticleRecord {
  if (!isObject(value)) throw new Error('Each static article must be an object.')

  const frontmatter = articleFrontmatterSchema.parse({
    title: value.title,
    description: value.description,
    slug: value.slug,
    locale: value.locale,
    category: value.category,
    updatedAt: value.updatedAt,
    publishedAt: value.publishedAt,
    image: value.image,
    imageAlt: value.imageAlt,
    draft: value.draft,
    order: value.order,
    tags: value.tags,
    featured: value.featured,
    related: value.related,
    seo: value.seo,
  })
  if (frontmatter.draft) throw new Error('Static article payloads must contain published records only.')
  if (typeof value.body !== 'string') throw new Error('Static article body is required.')
  const path = `/${frontmatter.category}/${frontmatter.slug}/`
  if (value.path !== path) throw new Error(`Static article path must be canonical: ${path}`)
  validateArticleMdx(value.body, path)

  const headings = extractHeadings(value.body)
  if (JSON.stringify(value.headings) !== JSON.stringify(headings)) {
    throw new Error(`Static article headings do not match its MDX body: ${path}`)
  }

  return {
    ...frontmatter,
    path,
    body: value.body,
    headings,
    headingTree: buildHeadingTree(headings),
  }
}

export function readStaticArticles(
  serialized = process.env.CORSAIR_COVE_ARTICLES,
): StaticArticleRecord[] {
  if (!serialized) throw new Error('Static article content is missing.')

  let parsed: unknown
  try {
    parsed = JSON.parse(serialized)
  } catch (error) {
    throw new Error('Static article content must be valid JSON.', { cause: error })
  }
  if (!Array.isArray(parsed)) throw new Error('Static article content must be an array.')

  return parsed.map(readStaticArticle)
}

export function findStaticArticle(
  articles: readonly StaticArticleRecord[],
  path: string,
): StaticArticleRecord {
  const article = articles.find((candidate) => candidate.path === path)
  if (!article) throw new Error(`Published article is missing from the static content boundary: ${path}`)
  return article
}

export function getAdjacentStaticArticles(
  articles: readonly StaticArticleRecord[],
  article: StaticArticleRecord,
): Readonly<{ next?: StaticArticleRecord; previous?: StaticArticleRecord }> {
  const index = articles.findIndex((candidate) => candidate.path === article.path)
  if (index < 0) return {}
  return {
    previous: index > 0 ? articles[index - 1] : undefined,
    next: index < articles.length - 1 ? articles[index + 1] : undefined,
  }
}

function relatedPath(article: StaticArticleRecord, reference: string): string {
  return reference.includes('/') ? `/${reference}/` : `/${article.category}/${reference}/`
}

export function getRelatedStaticArticles(
  articles: readonly StaticArticleRecord[],
  article: StaticArticleRecord,
  limit: number,
): StaticArticleRecord[] {
  if (limit <= 0) return []
  const byPath = new Map(articles.map((candidate) => [candidate.path, candidate]))
  const included = new Set([article.path])
  const related: StaticArticleRecord[] = []

  for (const reference of article.related ?? []) {
    const candidate = byPath.get(relatedPath(article, reference))
    if (!candidate || included.has(candidate.path)) continue
    related.push(candidate)
    included.add(candidate.path)
    if (related.length === limit) return related
  }

  for (const candidate of articles) {
    if (candidate.category !== article.category || included.has(candidate.path)) continue
    related.push(candidate)
    included.add(candidate.path)
    if (related.length === limit) break
  }
  return related
}
