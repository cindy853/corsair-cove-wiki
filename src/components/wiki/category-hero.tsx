import { categories } from '@/content/categories'
import type { HomeArticleSummary } from '@/content/home'

type CategoryHeroProps = Readonly<{
  articles: readonly HomeArticleSummary[]
}>

export function CategoryHero({ articles }: CategoryHeroProps) {
  const publishedArticles = articles.filter((article) => !article.draft)
  const publishedGuides = publishedArticles.filter((article) => article.category === 'guides')
  const counts = [
    { label: 'Categories', value: categories.length },
    { label: 'Published article', value: publishedArticles.length },
    { label: 'Published guide', value: publishedGuides.length },
  ]

  return (
    <section
      className="wiki-module wiki-hero"
      data-module="category-hero"
      data-testid="wiki-module"
    >
      <div className="wiki-module__inner wiki-hero__layout">
        <div>
          <p className="wiki-eyebrow">Wiki</p>
          <h1>Corsair Cove Wiki</h1>
          <p className="wiki-hero__deck">
            A focused reference for building a connected pirate haven, managing people and
            production, and preparing dependable voyages across the Seven Seas.
          </p>
        </div>
        <ul aria-label="Wiki content counts" className="wiki-counts">
          {counts.map((count) => (
            <li data-testid="wiki-count" key={count.label}>
              <strong>{count.value}</strong>
              <span>{count.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default CategoryHero
