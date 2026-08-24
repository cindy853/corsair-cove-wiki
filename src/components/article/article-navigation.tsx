import Link from 'next/link'

import type { StaticArticleRecord } from '@/content/article-content'

type ArticleNavigationProps = Readonly<{
  next?: StaticArticleRecord
  previous?: StaticArticleRecord
}>

export function ArticleNavigation({ next, previous }: ArticleNavigationProps) {
  if (!previous && !next) return null

  return (
    <nav aria-label="Article navigation" className="article-navigation">
      {previous ? <Link href={previous.path}>Previous: {previous.title}</Link> : <span />}
      {next ? <Link href={next.path}>Next: {next.title}</Link> : null}
    </nav>
  )
}
