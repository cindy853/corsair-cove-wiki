import { categories } from '@/content/categories'
import type { StaticArticleRecord } from '@/content/article-content'

type ArticleHeaderProps = Readonly<{
  article: StaticArticleRecord
}>

function displayDate(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00Z`))
}

function displayTag(value: string): string {
  return value.replace(/(^|-)([a-z])/g, (_match, separator: string, letter: string) => (
    `${separator ? ' ' : ''}${letter.toUpperCase()}`
  ))
}

export function ArticleHeader({ article }: ArticleHeaderProps) {
  const category = categories.find((candidate) => candidate.key === article.category)

  return (
    <header className="article-header">
      <div className="article-header__metadata" data-testid="article-metadata">
        <span>{category?.name ?? article.category}</span>
        {article.tags?.map((tag) => <span key={tag}>{displayTag(tag)}</span>)}
        <time dateTime={article.updatedAt}>Updated {displayDate(article.updatedAt)}</time>
      </div>
      <h1>{article.title}</h1>
      <p className="article-header__deck" data-testid="article-deck">{article.description}</p>
    </header>
  )
}
