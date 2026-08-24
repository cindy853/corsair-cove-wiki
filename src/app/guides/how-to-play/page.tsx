import Link from 'next/link'

import { ArticleHeader } from '@/components/article/article-header'
import { ArticleLayout } from '@/components/article/article-layout'
import { ArticleNavigation } from '@/components/article/article-navigation'
import { Breadcrumbs } from '@/components/article/breadcrumbs'
import { RelatedArticles } from '@/components/article/related-articles'
import { TableOfContents } from '@/components/article/table-of-contents'
import { ArticleMdx } from '@/components/mdx/mdx-components'
import { MediaFigure } from '@/components/ui/media-figure'
import {
  findStaticArticle,
  getAdjacentStaticArticles,
  getRelatedStaticArticles,
  readStaticArticles,
} from '@/content/article-content'
import { ArticleJsonLd, BreadcrumbListJsonLd } from '@/seo/structured-data'
import { buildArticleSeoInput, buildPageMetadata } from '@/seo/metadata'

function breadcrumbTitle(title: string): string {
  return title.split(':').at(-1)?.trim() || title
}

export function generateMetadata() {
  const article = findStaticArticle(readStaticArticles(), '/guides/how-to-play/')
  return buildPageMetadata(buildArticleSeoInput(article))
}

export default function ArticlePage() {
  const articles = readStaticArticles()
  const article = findStaticArticle(articles, '/guides/how-to-play/')
  const adjacent = getAdjacentStaticArticles(articles, article)
  const related = getRelatedStaticArticles(articles, article, 3)

  return (
    <article className="article-page">
      <ArticleJsonLd article={article} />
      <BreadcrumbListJsonLd
        currentName={breadcrumbTitle(article.title)}
        currentPath="/guides/how-to-play/"
      />
      <Breadcrumbs currentItem={breadcrumbTitle(article.title)} />
      <ArticleLayout rail={<>
        <TableOfContents headings={article.headingTree} variant="desktop" />
        <Link className="article-rail__all-guides" href="/wiki/">All Guides</Link>
      </>}>
        <ArticleHeader article={article} />
        <div className="article-featured-media">
          <MediaFigure
            alt={article.imageAlt}
            height={1080}
            sizes="(min-width: 64rem) 46rem, 100vw"
            src={article.image}
            width={1920}
          />
        </div>
        <TableOfContents headings={article.headingTree} variant="mobile" />
        <ArticleMdx expectedHeadings={article.headings} source={article.body} />
        <ArticleNavigation next={adjacent.next} previous={adjacent.previous} />
        <RelatedArticles articles={related} />
        <Link className="article-all-guides" data-testid="all-guides-link" href="/wiki/">
          All Guides
        </Link>
      </ArticleLayout>
    </article>
  )
}
