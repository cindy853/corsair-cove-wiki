import {
  AllArticles,
  BackHome,
  ExploreMore,
  FeaturedArticles,
} from '@/components/wiki/article-collections'
import { CategoryHero } from '@/components/wiki/category-hero'
import {
  CategoryCardGrid,
  CategoryReferenceTable,
} from '@/components/wiki/category-reference-table'
import { PageAnchorNavigation } from '@/components/wiki/page-anchor-navigation'
import { readHomeArticleSummaries } from '@/content/home'
import { buildPageMetadata, wikiSeoInput } from '@/seo/metadata'

export const metadata = buildPageMetadata(wikiSeoInput)

export default async function WikiPage() {
  const publishedArticles = readHomeArticleSummaries()

  return (
    <div className="wiki-page">
      <CategoryHero articles={publishedArticles} />
      <PageAnchorNavigation />
      <section
        className="wiki-module wiki-introduction"
        data-module="introduction"
        data-testid="wiki-module"
        id="introduction"
      >
        <div className="wiki-module__inner wiki-introduction__layout">
          <div className="wiki-section-heading">
            <p className="wiki-eyebrow">About this reference</p>
            <h2>Build Knowledge from Settlement to Sea</h2>
          </div>
          <div className="wiki-introduction__copy">
            <p>
              The Corsair Cove Wiki organizes verified guidance around the systems players inspect
              most often: settlement setup, population, resources, buildings, trade, and voyages.
            </p>
            <p>
              Categories provide a stable map of current and planned coverage. Published articles
              remain the only linked destinations, so an editorial topic never becomes an empty
              route before its guide is ready.
            </p>
          </div>
        </div>
      </section>
      <CategoryReferenceTable articles={publishedArticles} />
      <CategoryCardGrid />
      <FeaturedArticles articles={publishedArticles} />
      <AllArticles articles={publishedArticles} />
      <ExploreMore />
      <BackHome />
    </div>
  )
}
