import Link from 'next/link'
import type { ReactNode } from 'react'

import type { ArticleRecord } from '@/content/load-content'

import { MediaFigure } from './media-figure'

type ArticleSummaryFields = Pick<
  ArticleRecord,
  | 'category'
  | 'description'
  | 'draft'
  | 'featured'
  | 'image'
  | 'imageAlt'
  | 'publishedAt'
  | 'title'
  | 'updatedAt'
>

export type ArticleSummary = Readonly<
  ArticleSummaryFields & Partial<Pick<ArticleRecord, 'path'>>
>

export type ArticleCardVariant = 'update' | 'featured' | 'standard'

type ArticleCardProps = Readonly<{
  article: ArticleSummary
  variant: ArticleCardVariant
}>

function CardMedia({ article }: { article: ArticleSummary }) {
  return (
    <MediaFigure
      alt={article.imageAlt}
      height={1080}
      sizes="(min-width: 64rem) 24rem, (min-width: 40rem) 50vw, 100vw"
      src={article.image}
      width={1920}
    />
  )
}

function cardContent(article: ArticleSummary, variant: ArticleCardVariant): ReactNode {
  if (variant === 'update') {
    return (
      <article className="article-card article-card--update">
        <p className="article-card__eyebrow">Latest update</p>
        <h3>{article.title}</h3>
        <time dateTime={article.publishedAt}>{article.publishedAt}</time>
        <p>{article.description}</p>
      </article>
    )
  }

  if (variant === 'featured') {
    return (
      <article className="article-card article-card--featured">
        <CardMedia article={article} />
        <header>
          <p className="article-card__eyebrow">Featured guide</p>
          <h3>{article.title}</h3>
        </header>
        <p>{article.description}</p>
      </article>
    )
  }

  return (
    <article className="article-card article-card--standard">
      <div className="article-card__media"><CardMedia article={article} /></div>
      <div className="article-card__body">
        <p className="article-card__eyebrow">{article.category.replace('-', ' ')}</p>
        <h3>{article.title}</h3>
        <p>{article.description}</p>
        <time dateTime={article.updatedAt}>Updated {article.updatedAt}</time>
      </div>
    </article>
  )
}

export function ArticleCard({ article, variant }: ArticleCardProps) {
  const content = cardContent(article, variant)
  return !article.draft && article.path ? (
    <Link className="article-card__link" href={article.path}>
      {content}
    </Link>
  ) : content
}

export default ArticleCard
