import { FeaturedGuidesSection } from '@/components/home/article-sections'
import { readHomeArticleSummaries } from '@/content/home'

export default function GuidesPage() {
  const publishedArticles = readHomeArticleSummaries()
  const featuredGuide = publishedArticles.find((article) => (
    article.category === 'guides' && article.featured
  )) ?? publishedArticles.find((article) => article.category === 'guides')

  return (
    <div className="home-page">
      <h1 className="visually-hidden">Guides</h1>
      <FeaturedGuidesSection article={featuredGuide} />
    </div>
  )
}
