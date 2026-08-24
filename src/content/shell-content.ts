import { isCategoryKey } from './categories'
import type { ArticleRecord } from './load-content'

export type ShellArticleSummary = Readonly<
  Pick<ArticleRecord, 'category' | 'draft' | 'path' | 'title'>
>

const canonicalPathPattern = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)+$/

export function readShellArticleSummaries(
  serialized = process.env.CORSAIR_COVE_SHELL_ARTICLES,
): ShellArticleSummary[] {
  if (!serialized) throw new Error('Shell article summaries are missing.')

  let parsed: unknown
  try {
    parsed = JSON.parse(serialized)
  } catch (error) {
    throw new Error('Shell article summaries must be valid JSON.', { cause: error })
  }

  if (!Array.isArray(parsed)) throw new Error('Shell article summaries must be an array.')

  return parsed.map((value) => {
    if (!value || typeof value !== 'object') {
      throw new Error('Each shell article summary must be an object.')
    }

    const record = value as Record<string, unknown>
    if (!isCategoryKey(record.category)) {
      throw new Error('Shell article summary has an invalid category.')
    }
    if (record.draft !== false) {
      throw new Error('Shell article summaries must contain published records only.')
    }
    if (typeof record.path !== 'string' || !canonicalPathPattern.test(record.path)) {
      throw new Error('Shell article summary path must be canonical.')
    }
    if (typeof record.title !== 'string' || !record.title.trim()) {
      throw new Error('Shell article summary title must be nonempty.')
    }

    return {
      category: record.category,
      draft: record.draft,
      path: record.path,
      title: record.title,
    }
  })
}
