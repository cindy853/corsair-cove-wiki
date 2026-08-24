import Image from 'next/image'
import Link from 'next/link'

import { categories } from '@/content/categories'
import type { ShellArticleSummary } from '@/content/shell-content'

type SiteFooterProps = Readonly<{
  articles: readonly ShellArticleSummary[]
}>

export function SiteFooter({ articles }: SiteFooterProps) {
  const publishedArticles = articles.filter((article) => !article.draft && article.path)
  const publishedGuides = publishedArticles.filter((article) => article.category === 'guides')
  const guideLabel = `${publishedGuides.length} published ${publishedGuides.length === 1 ? 'guide' : 'guides'}`

  return (
    <footer className="site-footer">
      <div className="site-footer__sitemap">
        <section>
          <h2>Wiki Navigation</h2>
          <ul>
            <li><Link href="/">Home</Link></li>
            <li><span>{guideLabel}</span></li>
            <li><Link href="/wiki/">Wiki Index</Link></li>
          </ul>
        </section>
        <section>
          <h2>Game Status</h2>
          <p>Released July 31, 2026</p>
          <p>Windows PC</p>
        </section>
        <section className="site-footer__description">
          <div className="site-footer__identity">
            <Image
              alt=""
              aria-hidden="true"
              height={48}
              src="/images/logo/corsair-cove-wiki-mark.png"
              width={48}
            />
            <strong>Corsair Cove Wiki</strong>
          </div>
          <p>
            A fan-made editorial guide to building a pirate haven, managing its people and
            production, and preparing voyages across the Seven Seas.
          </p>
        </section>
        <section>
          <h2>Game Categories</h2>
          <ul>
            {categories.map((category) => (
              <li key={category.key}>
                <Link href={`/#${category.key}`}>{category.name}</Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Guides</h2>
          <ul>
            {publishedGuides.map((guide) => (
              <li key={guide.path}>
                <Link href={guide.path!}>{guide.title}</Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Resources</h2>
          <ul>
            <li>
              <a href="https://store.steampowered.com/app/1368140/">Official Steam page</a>
            </li>
            <li>
              <a href="https://www.youtube.com/watch?v=GsKcFE9oMFA">Official announcement trailer</a>
            </li>
          </ul>
        </section>
        <section>
          <h2>Community</h2>
          <p>Community destinations will appear here when official links are approved.</p>
        </section>
      </div>
      <div className="site-footer__legal">
        <p>Fan-made and not affiliated with Limbic Entertainment or Hooded Horse.</p>
        <ul aria-label="Legal information">
          <li><span>Privacy</span></li>
          <li><span>Terms</span></li>
        </ul>
      </div>
    </footer>
  )
}

export default SiteFooter
