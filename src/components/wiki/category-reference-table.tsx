import { CategoryCard } from '@/components/ui/category-card'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table'
import { categoryOverviews, type HomeArticleSummary } from '@/content/home'

type CategoryReferenceProps = Readonly<{
  articles: readonly HomeArticleSummary[]
}>

type CategoryReferenceRow = Readonly<{
  description: string
  name: string
  status: string
}>

function publishedStatus(count: number): string {
  if (count === 0) return 'Planned coverage'
  return `${count} published ${count === 1 ? 'article' : 'articles'}`
}

const columns: DataTableColumn<CategoryReferenceRow>[] = [
  { accessor: (row) => row.name, header: 'Category', id: 'category' },
  { accessor: (row) => row.description, header: 'Coverage', id: 'coverage' },
  { accessor: (row) => row.status, header: 'Status', id: 'status' },
]

export function CategoryReferenceTable({ articles }: CategoryReferenceProps) {
  const rows = categoryOverviews.map(({ category, description }) => ({
    description,
    name: category.name,
    status: publishedStatus(articles.filter((article) => article.category === category.key).length),
  }))

  return (
    <section
      className="wiki-module wiki-reference"
      data-module="category-reference"
      data-testid="wiki-module"
      id="category-reference"
    >
      <div className="wiki-module__inner">
        <div className="wiki-section-heading">
          <p className="wiki-eyebrow">Coverage map</p>
          <h2>Category Reference</h2>
          <p>Published material is separated from topics reserved for verified future coverage.</p>
        </div>
        <div className="wiki-reference__table" data-testid="category-reference-list">
          <DataTable caption="Corsair Cove wiki category coverage" columns={columns} rows={rows} />
        </div>
      </div>
    </section>
  )
}

export function CategoryCardGrid() {
  return (
    <section
      className="wiki-module"
      data-module="categories"
      data-testid="wiki-module"
      id="categories"
    >
      <div className="wiki-module__inner">
        <div className="wiki-section-heading">
          <p className="wiki-eyebrow">Browse by topic</p>
          <h2>Categories</h2>
          <p>Use these stable page anchors while dedicated category hubs remain unpublished.</p>
        </div>
        <div className="wiki-category-grid" data-testid="wiki-category-list">
          {categoryOverviews.map(({ category, description, image }) => (
            <div className="wiki-category-grid__item" id={category.key} key={category.key}>
              <CategoryCard
                category={category}
                description={description}
                href={`/wiki/#${category.key}`}
                image={image}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
