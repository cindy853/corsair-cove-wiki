import { FeaturedGuidesSection, LatestUpdatesSection } from '@/components/home/article-sections'
import { CategoryExplorer } from '@/components/home/category-explorer'
import { FAQSection, FinalCTA } from '@/components/home/final-cta'
import { GameFacts } from '@/components/home/game-facts'
import { GameOverview } from '@/components/home/game-overview'
import { JourneySection } from '@/components/home/journey-section'
import { OfficialMedia } from '@/components/home/official-media'
import {
  BuildingsPreview,
  GoldenCityPreview,
  PopulationPreview,
  ResourcesPreview,
  TradingPreview,
} from '@/components/home/structured-preview'
import { WikiHero } from '@/components/home/wiki-hero'
import { readHomeArticleSummaries } from '@/content/home'
import { WebSiteJsonLd } from '@/seo/structured-data'
import { buildPageMetadata, homeSeoInput } from '@/seo/metadata'

export const metadata = buildPageMetadata(homeSeoInput)

export default async function HomePage() {
  const publishedArticles = readHomeArticleSummaries()
  const featuredGuide = publishedArticles.find((article) => (
    article.category === 'guides' && article.featured
  )) ?? publishedArticles.find((article) => article.category === 'guides')

  return (
    <div className="home-page">
      <WebSiteJsonLd description={homeSeoInput.description} />
      <WikiHero />
      <OfficialMedia />
      <LatestUpdatesSection />
      <FeaturedGuidesSection article={featuredGuide} />
      <JourneySection />
      <CategoryExplorer />
      <GameOverview />
      <GameFacts />
      <BuildingsPreview />
      <PopulationPreview />
      <TradingPreview />
      <ResourcesPreview />
      <GoldenCityPreview />
      <FAQSection />
      <FinalCTA guideHref={featuredGuide?.path} />
    </div>
  )
}
