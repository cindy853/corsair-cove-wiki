import { ArticleCard } from '@/components/ui/article-card'
import { ButtonLink } from '@/components/ui/button-link'
import { CategoryCard } from '@/components/ui/category-card'
import type { CategoryKey } from '@/content/categories'
import { categoryOverviews, type HomeArticleSummary } from '@/content/home'

type ArticleCollectionProps = Readonly<{
  articles: readonly HomeArticleSummary[]
}>

function featuredArticle(articles: readonly HomeArticleSummary[]): HomeArticleSummary | undefined {
  return articles.find((article) => article.featured) ?? articles[0]
}

export function FeaturedArticles({ articles }: ArticleCollectionProps) {
  const article = featuredArticle(articles)

  return (
    <section
      className="wiki-module"
      data-module="featured-articles"
      data-testid="wiki-module"
      id="featured-articles"
    >
      <div className="wiki-module__inner">
        <div className="wiki-section-heading">
          <p className="wiki-eyebrow">Start here</p>
          <h2>Featured Articles</h2>
          <p>The published beginner guide covers the complete settlement-to-voyage loop.</p>
        </div>
        <div className="wiki-featured-article">
          {article ? <ArticleCard article={article} variant="featured" /> : (
            <p className="wiki-status">No published article is available.</p>
          )}
        </div>
      </div>
    </section>
  )
}

export function AllArticles({ articles }: ArticleCollectionProps) {
  const featured = featuredArticle(articles)
  const remainingArticles = articles.filter((article) => article.path !== featured?.path)

  return (
    <section
      className="wiki-module wiki-all-articles"
      data-module="all-articles"
      data-testid="wiki-module"
      id="all-articles"
    >
      <div className="wiki-module__inner">
        <div className="wiki-section-heading">
          <p className="wiki-eyebrow">Published index</p>
          <h2>All Articles</h2>
        </div>
        {remainingArticles.length > 0 ? (
          <div className="wiki-article-grid">
            {remainingArticles.map((article) => (
              <ArticleCard article={article} key={article.path} variant="standard" />
            ))}
          </div>
        ) : (
          <p className="wiki-status" role="status">
            The current published article is featured above and is not repeated here.
          </p>
        )}
      </div>
    </section>
  )
}

const exploreMoreKeys: readonly CategoryKey[] = ['golden-city', 'buildings', 'exploration']

export function ExploreMore() {
  const entries = exploreMoreKeys.map((key) => {
    const entry = categoryOverviews.find(({ category }) => category.key === key)
    if (!entry) throw new Error(`Missing approved category overview: ${key}`)
    return entry
  })

  return (
    <section
      className="wiki-module"
      data-module="explore-more"
      data-testid="wiki-module"
      id="explore-more"
    >
      <div className="wiki-module__inner">
        <div className="wiki-section-heading">
          <p className="wiki-eyebrow">Across the wiki</p>
          <h2>Explore More</h2>
          <p>Continue across three core topics without leaving the published aggregate.</p>
        </div>
        <div className="wiki-explore-grid">
          {entries.map(({ category, description, image }) => (
            <CategoryCard
              category={category}
              description={description}
              href={`/wiki/#${category.key}`}
              image={image}
              key={category.key}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export function BackHome() {
  return (
    <section
      className="wiki-module wiki-back-home"
      data-module="back-home"
      data-testid="wiki-module"
    >
      <div className="wiki-module__inner wiki-back-home__inner">
        <div>
          <p className="wiki-eyebrow">Corsair Cove overview</p>
          <h2>Return to the Home Reference</h2>
        </div>
        <ButtonLink href="/" variant="secondary">Back to Home</ButtonLink>
      </div>
    </section>
  )
}
