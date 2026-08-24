import { CategoryCard } from '@/components/ui/category-card'
import { categoryOverviews } from '@/content/home'

export function CategoryExplorer() {
  return (
    <section
      className="home-module"
      data-module="category-explorer"
      data-testid="home-module"
      id="exploration"
    >
      <div className="home-module__inner">
        <div className="home-section-heading">
          <p className="home-eyebrow">Browse the wiki</p>
          <h2>Category Explorer</h2>
          <p>Eight stable topics organize published guides and the verified previews below.</p>
        </div>
        <div className="home-category-grid" data-testid="category-list">
          {categoryOverviews.map(({ category, description, image, note }) => (
            <div className="home-category-grid__item" key={category.key}>
              <p className="home-category-grid__note">{note}</p>
              <CategoryCard
                category={category}
                description={description}
                href={`/#${category.key}`}
                image={image}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CategoryExplorer
