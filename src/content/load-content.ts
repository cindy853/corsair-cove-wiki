import { readFile, readdir, stat } from 'node:fs/promises'
import { join, relative, resolve, sep } from 'node:path'
import { parseDocument } from 'yaml'

import type { CategoryKey } from './categories'
import { buildHeadingTree, extractHeadings, type FlatHeading, type HeadingNode } from './heading-tree'
import { validateArticleMdx } from './mdx-pipeline'
import { articleFrontmatterSchema, type ArticleFrontmatter } from './schema'

export type ArticleRecord = ArticleFrontmatter & Readonly<{
  path: string
  sourcePath: string
  body: string
  headings: FlatHeading[]
  headingTree: HeadingNode[]
}>

export type ContentRepository = Readonly<{
  getPublishedArticles(locale: 'en'): Promise<ArticleRecord[]>
  getArticle(locale: 'en', category: CategoryKey, slug: string): Promise<ArticleRecord | null>
  getRelatedArticles(article: ArticleRecord, limit: number): Promise<ArticleRecord[]>
}>

type ContentRepositoryOptions = Readonly<{
  contentRoot: string
  publicRoot: string
}>

type ParsedMdx = Readonly<{
  frontmatter: unknown
  body: string
}>

function parseFrontmatterBlock(block: string, sourcePath: string): unknown {
  const document = parseDocument(block, {
    prettyErrors: true,
    uniqueKeys: true,
  })
  if (document.errors.length > 0) {
    throw new Error(
      `Invalid YAML frontmatter in ${sourcePath}: ${document.errors.map((error) => error.message).join('; ')}`,
    )
  }

  return document.toJS()
}

function parseMdx(source: string, sourcePath: string): ParsedMdx {
  const normalized = source.replace(/\r\n?/g, '\n')
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/.exec(normalized)
  if (!match) {
    throw new Error(`MDX article is missing a valid frontmatter block: ${sourcePath}`)
  }

  return {
    frontmatter: parseFrontmatterBlock(match[1], sourcePath),
    body: match[2].replace(/^\n/, ''),
  }
}

async function findMdxFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return findMdxFiles(path)
    return entry.isFile() && entry.name.endsWith('.mdx') ? [path] : []
  }))
  return nested.flat().sort()
}

function canonicalPath(frontmatter: ArticleFrontmatter): string {
  return `/${frontmatter.category}/${frontmatter.slug}/`
}

function compareEditorialOrder(left: ArticleRecord, right: ArticleRecord): number {
  return left.order - right.order || left.title.localeCompare(right.title, 'en') || left.path.localeCompare(right.path, 'en')
}

async function loadArticles(options: ContentRepositoryOptions): Promise<ArticleRecord[]> {
  const files = await findMdxFiles(options.contentRoot)
  const records = await Promise.all(files.map(async (sourcePath) => {
    const source = await readFile(sourcePath, 'utf8')
    const parsed = parseMdx(source, sourcePath)
    const frontmatter = articleFrontmatterSchema.parse(parsed.frontmatter)
    validateArticleMdx(parsed.body, sourcePath)
    const relativeSource = relative(options.contentRoot, sourcePath).split(sep)
    if (relativeSource[0] !== frontmatter.locale || relativeSource[1] !== frontmatter.category) {
      throw new Error(`Article locale/category does not match its content directory: ${sourcePath}`)
    }

    const imagesRoot = resolve(options.publicRoot, 'images')
    const imagePath = resolve(options.publicRoot, `.${frontmatter.image}`)
    if (!imagePath.startsWith(`${imagesRoot}${sep}`)) {
      throw new Error(`Article image resolves outside the public images directory: ${sourcePath}`)
    }
    try {
      const imageFile = await stat(imagePath)
      if (!imageFile.isFile()) throw new Error('Image path is not a file.')
    } catch (error) {
      throw new Error(`Article image does not exist: ${frontmatter.image} (${sourcePath})`, { cause: error })
    }

    const headings = extractHeadings(parsed.body)
    return {
      ...frontmatter,
      path: canonicalPath(frontmatter),
      sourcePath,
      body: parsed.body,
      headings,
      headingTree: buildHeadingTree(headings),
    }
  }))

  const paths = new Map<string, string>()
  for (const record of records) {
    const firstSource = paths.get(record.path)
    if (firstSource) {
      throw new Error(`Duplicate canonical path ${record.path}: ${firstSource} and ${record.sourcePath}`)
    }
    paths.set(record.path, record.sourcePath)
  }

  return records.sort(compareEditorialOrder)
}

function relatedPath(article: ArticleRecord, reference: string): string {
  return reference.includes('/') ? `/${reference}/` : `/${article.category}/${reference}/`
}

export function createContentRepository(options: ContentRepositoryOptions): ContentRepository {
  return {
    async getPublishedArticles(locale) {
      return (await loadArticles(options)).filter((record) => record.locale === locale && !record.draft)
    },

    async getArticle(locale, category, slug) {
      return (await this.getPublishedArticles(locale)).find(
        (record) => record.category === category && record.slug === slug,
      ) ?? null
    },

    async getRelatedArticles(article, limit) {
      if (limit <= 0) return []
      const published = await this.getPublishedArticles(article.locale)
      const byPath = new Map(published.map((record) => [record.path, record]))
      const related: ArticleRecord[] = []
      const included = new Set([article.path])

      for (const reference of article.related ?? []) {
        const record = byPath.get(relatedPath(article, reference))
        if (!record || included.has(record.path)) continue
        related.push(record)
        included.add(record.path)
        if (related.length === limit) return related
      }

      for (const record of published) {
        if (record.category !== article.category || included.has(record.path)) continue
        related.push(record)
        included.add(record.path)
        if (related.length === limit) break
      }

      return related
    },
  }
}

const defaultRepository = createContentRepository({
  contentRoot: join(process.cwd(), 'content'),
  publicRoot: join(process.cwd(), 'public'),
})

export function getPublishedArticles(locale: 'en'): Promise<ArticleRecord[]> {
  return defaultRepository.getPublishedArticles(locale)
}

export function getArticle(
  locale: 'en',
  category: CategoryKey,
  slug: string,
): Promise<ArticleRecord | null> {
  return defaultRepository.getArticle(locale, category, slug)
}

export function getRelatedArticles(article: ArticleRecord, limit: number): Promise<ArticleRecord[]> {
  return defaultRepository.getRelatedArticles(article, limit)
}
