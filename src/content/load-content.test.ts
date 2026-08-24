import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { categories } from './categories'
import { createContentRepository, getArticle, getPublishedArticles } from './load-content'
import { articleFrontmatterSchema } from './schema'

const validArticle = {
  title: 'How to Play',
  description: 'A beginner guide.',
  slug: 'how-to-play',
  locale: 'en',
  category: 'guides',
  updatedAt: '2026-08-23',
  publishedAt: '2026-08-23',
  image: '/images/screenshots/steam-screenshot-01.jpg',
  imageAlt: 'Vertical settlement, cliffs, waterfalls',
  draft: false,
  order: 10,
}

const temporaryDirectories: string[] = []

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((directory) => rm(directory, {
    force: true,
    recursive: true,
  })))
})

async function makeRepository() {
  const root = await mkdtemp(join(tmpdir(), 'corsair-cove-content-'))
  temporaryDirectories.push(root)
  const contentRoot = join(root, 'content')
  const publicRoot = join(root, 'public')
  await mkdir(join(publicRoot, 'images'), { recursive: true })
  await writeFile(join(publicRoot, 'images', 'article.jpg'), 'image')
  await writeFile(join(publicRoot, 'images', 'article.txt'), 'not an image')
  await writeFile(join(publicRoot, 'site.webmanifest'), '{}')

  return {
    contentRoot,
    publicRoot,
    repository: createContentRepository({ contentRoot, publicRoot }),
  }
}

async function writeArticle(
  contentRoot: string,
  filename: string,
  overrides: Record<string, unknown> = {},
) {
  const fields: Record<string, unknown> = {
    ...validArticle,
    image: '/images/article.jpg',
    ...overrides,
  }
  const articleDirectory = join(contentRoot, 'en', 'guides')
  await mkdir(articleDirectory, { recursive: true })

  const related = Array.isArray(fields.related)
    ? `related:\n${fields.related.map((value: unknown) => `  - "${String(value)}"`).join('\n')}\n`
    : ''

  const frontmatter = [
    '---',
    `title: "${fields.title}"`,
    `description: "${fields.description}"`,
    `slug: "${fields.slug}"`,
    `locale: "${fields.locale}"`,
    `category: "${fields.category}"`,
    `updatedAt: "${fields.updatedAt}"`,
    `publishedAt: "${fields.publishedAt}"`,
    `image: "${fields.image}"`,
    `imageAlt: "${fields.imageAlt}"`,
    `draft: ${fields.draft}`,
    `order: ${fields.order}`,
    related.trimEnd(),
    '---',
    '',
    '## Start',
    '',
    'Article body.',
  ].filter(Boolean).join('\n')

  await writeFile(join(articleDirectory, filename), frontmatter)
}

async function replaceFrontmatterValue(
  contentRoot: string,
  filename: string,
  field: keyof typeof validArticle,
  rawValue: string,
) {
  await writeArticle(contentRoot, filename)
  const path = join(contentRoot, 'en', 'guides', filename)
  const source = await readFile(path, 'utf8')
  await writeFile(path, source.replace(
    `${field}: "${String(validArticle[field])}"`,
    `${field}: ${rawValue}`,
  ))
}

async function insertFrontmatterYaml(contentRoot: string, filename: string, yaml: string) {
  await writeArticle(contentRoot, filename)
  const path = join(contentRoot, 'en', 'guides', filename)
  const source = await readFile(path, 'utf8')
  await writeFile(path, source.replace('\n---\n## Start', `\n${yaml}\n---\n## Start`))
}

async function replaceArticleBody(contentRoot: string, filename: string, body: string) {
  await writeArticle(contentRoot, filename)
  const path = join(contentRoot, 'en', 'guides', filename)
  const source = await readFile(path, 'utf8')
  await writeFile(path, source.replace('## Start\nArticle body.', body))
}

describe('article frontmatter', () => {
  it('rejects a category outside the approved taxonomy', () => {
    expect(() => articleFrontmatterSchema.parse({ ...validArticle, category: 'combat' })).toThrow()
  })

  it('rejects empty image alt text', () => {
    expect(() => articleFrontmatterSchema.parse({ ...validArticle, imageAlt: '' })).toThrow()
  })

  it.each([
    ['locale', 'fr'],
    ['updatedAt', '2026-02-30'],
    ['slug', 'How To Play'],
  ])('rejects an invalid %s', (field, value) => {
    expect(() => articleFrontmatterSchema.parse({ ...validArticle, [field]: value })).toThrow()
  })

  it.each([
    '/images/../site.webmanifest',
    '/images/article.txt',
  ])('rejects a noncanonical or non-image media path: %s', (image) => {
    expect(() => articleFrontmatterSchema.parse({ ...validArticle, image })).toThrow(/image/i)
  })
})

describe('content repository', () => {
  it('exposes the approved category order exactly', () => {
    expect(categories.map((category) => category.name)).toEqual([
      'Guides',
      'Golden City',
      'Population',
      'Resources',
      'Buildings',
      'Trading',
      'Exploration',
      'Updates',
    ])
  })

  it('indexes the single published English article at its canonical path', async () => {
    expect((await getPublishedArticles('en')).map((record) => record.path)).toEqual([
      '/guides/how-to-play/',
    ])
  })

  it('loads the current official Golden City Ring 3 classification', async () => {
    const article = await getArticle('en', 'guides', 'how-to-play')

    expect(article?.body).toContain('Ring 3')
    expect(article?.body).not.toContain('Ring 2')
  })

  it('excludes drafts from published indexes', async () => {
    const { contentRoot, repository } = await makeRepository()
    await writeArticle(contentRoot, 'published.mdx', { slug: 'published', order: 1 })
    await writeArticle(contentRoot, 'draft.mdx', { slug: 'draft', draft: true, order: 2 })

    expect((await repository.getPublishedArticles('en')).map((record) => record.slug)).toEqual([
      'published',
    ])
  })

  it('returns a matching article and null for an unknown slug', async () => {
    const { contentRoot, repository } = await makeRepository()
    await writeArticle(contentRoot, 'published.mdx', { slug: 'published' })

    await expect(repository.getArticle('en', 'guides', 'published')).resolves.toMatchObject({
      path: '/guides/published/',
      body: expect.stringContaining('Article body.'),
      headings: [{ depth: 2, id: 'start', text: 'Start' }],
    })
    await expect(repository.getArticle('en', 'guides', 'missing')).resolves.toBeNull()
  })

  it('skips missing related slugs and resolves explicit entries before editorial fallback', async () => {
    const { contentRoot, repository } = await makeRepository()
    await writeArticle(contentRoot, 'main.mdx', {
      slug: 'main',
      order: 1,
      related: ['guides/missing', 'guides/explicit'],
    })
    await writeArticle(contentRoot, 'fallback.mdx', { slug: 'fallback', order: 2 })
    await writeArticle(contentRoot, 'explicit.mdx', { slug: 'explicit', order: 20 })
    const article = await repository.getArticle('en', 'guides', 'main')

    expect(article).not.toBeNull()
    expect((await repository.getRelatedArticles(article!, 2)).map((record) => record.slug)).toEqual([
      'explicit',
      'fallback',
    ])
  })

  it('rejects a missing local image', async () => {
    const { contentRoot, repository } = await makeRepository()
    await writeArticle(contentRoot, 'missing-image.mdx', {
      image: '/images/not-there.jpg',
      slug: 'missing-image',
    })

    await expect(repository.getPublishedArticles('en')).rejects.toThrow(/image/i)
  })

  it('rejects image traversal even when the escaped target exists', async () => {
    const { contentRoot, repository } = await makeRepository()
    await writeArticle(contentRoot, 'traversal.mdx', {
      image: '/images/../site.webmanifest',
      slug: 'traversal',
    })

    await expect(repository.getPublishedArticles('en')).rejects.toThrow(/image/i)
  })

  it('rejects an existing non-image file used as article media', async () => {
    const { contentRoot, repository } = await makeRepository()
    await writeArticle(contentRoot, 'non-image.mdx', {
      image: '/images/article.txt',
      slug: 'non-image',
    })

    await expect(repository.getPublishedArticles('en')).rejects.toThrow(/image/i)
  })

  it.each(['null', '~'])('rejects the unquoted YAML null token %s for required text', async (token) => {
    const { contentRoot, repository } = await makeRepository()
    await replaceFrontmatterValue(contentRoot, 'null-title.mdx', 'title', token)

    await expect(repository.getPublishedArticles('en')).rejects.toThrow(/frontmatter|title/i)
  })

  it('rejects a YAML null with an inline comment for required text', async () => {
    const { contentRoot, repository } = await makeRepository()
    await replaceFrontmatterValue(contentRoot, 'commented-null-title.mdx', 'title', 'null # missing title')

    await expect(repository.getPublishedArticles('en')).rejects.toThrow(/frontmatter|title/i)
  })

  it('rejects a mapping item where tags requires strings', async () => {
    const { contentRoot, repository } = await makeRepository()
    await insertFrontmatterYaml(contentRoot, 'mapped-tag.mdx', 'tags:\n  - foo: bar')

    await expect(repository.getPublishedArticles('en')).rejects.toThrow(/frontmatter|tags/i)
  })

  it('rejects unsupported YAML block structures clearly', async () => {
    const { contentRoot, repository } = await makeRepository()
    await replaceFrontmatterValue(contentRoot, 'block-description.mdx', 'description', '|')

    await expect(repository.getPublishedArticles('en')).rejects.toThrow(/description|frontmatter/i)
  })

  it('rejects duplicate canonical paths', async () => {
    const { contentRoot, repository } = await makeRepository()
    await writeArticle(contentRoot, 'first.mdx', { slug: 'duplicate' })
    await writeArticle(contentRoot, 'second.mdx', { slug: 'duplicate' })

    await expect(repository.getPublishedArticles('en')).rejects.toThrow(/duplicate canonical path/i)
  })

  it('rejects unknown editorial JSX during repository validation', async () => {
    const { contentRoot, repository } = await makeRepository()
    await replaceArticleBody(contentRoot, 'unknown-component.mdx', '<PromoBanner />')

    await expect(repository.getPublishedArticles('en')).rejects.toThrow(/PromoBanner|approved MDX/i)
  })

  it('rejects malformed approved JSX during repository validation', async () => {
    const { contentRoot, repository } = await makeRepository()
    await replaceArticleBody(
      contentRoot,
      'malformed-component.mdx',
      '<Callout type="tip" title="Missing close">\nBroken content.',
    )

    await expect(repository.getPublishedArticles('en')).rejects.toThrow(/MDX|Callout|end of file/i)
  })
})
