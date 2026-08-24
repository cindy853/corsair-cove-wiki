import { ArticleCard } from '@/components/ui/article-card'
import type { StaticArticleRecord } from '@/content/article-content'

type RelatedArticlesProps = Readonly<{
  articles: readonly StaticArticleRecord[]
}>

export function RelatedArticles({ articles }: RelatedArticlesProps) {
  if (articles.length === 0) return null

  return (
    <section className="article-related" data-testid="related-articles">
      <p className="article-related__eyebrow">Related</p>
      <h2>More Guides</h2>
      <div className="article-related__grid">
        {articles.map((article) => (
          <ArticleCard article={article} key={article.path} variant="standard" />
        ))}
      </div>
    </section>
  )
}
