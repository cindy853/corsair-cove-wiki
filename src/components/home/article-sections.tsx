import { ArticleCard } from '@/components/ui/article-card'
import type { HomeArticleSummary } from '@/content/home'

type FeaturedGuidesSectionProps = Readonly<{
  article?: HomeArticleSummary
}>

export function LatestUpdatesSection() {
  return (
    <section
      className="home-module home-updates"
      data-module="latest-updates"
      data-testid="home-module"
      id="updates"
    >
      <div className="home-module__inner">
        <div className="home-section-heading home-section-heading--row">
          <div>
            <p className="home-eyebrow">Editorial status</p>
            <h2>Latest Updates</h2>
          </div>
          <p>Patch and editorial notes will be indexed only after publication.</p>
        </div>
        <div className="home-empty-state" role="status">
          <strong>No published updates yet.</strong>
          <span>The module is ready for the first verified update article.</span>
        </div>
      </div>
    </section>
  )
}

export function FeaturedGuidesSection({ article }: FeaturedGuidesSectionProps) {
  return (
    <section
      className="home-module"
      data-module="featured-guides"
      data-testid="home-module"
      id="guides"
    >
      <div className="home-module__inner">
        <div className="home-section-heading">
          <p className="home-eyebrow">Published guidance</p>
          <h2>Featured Guide</h2>
          <p>Start with the complete settlement-to-voyage loop before opening a narrower topic.</p>
        </div>
        <div className="home-featured-guide">
          {article ? (
            <ArticleCard article={article} variant="featured" />
          ) : (
            <p className="home-empty-state">No published guide is available.</p>
          )}
        </div>
      </div>
    </section>
  )
}
