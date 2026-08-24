import { ButtonLink } from '@/components/ui/button-link'
import { MediaFigure } from '@/components/ui/media-figure'
import { heroActions, heroFacts, heroMedia, heroReleaseReview } from '@/content/home'

export function WikiHero() {
  return (
    <section className="home-module home-hero" data-module="hero" data-testid="home-module">
      <div className="home-module__inner home-hero__grid">
        <div className="home-hero__copy">
          <p className="home-eyebrow">Fan-Made Community Wiki</p>
          <h1>Corsair Cove Wiki</h1>
          <p className="home-hero__deck" data-testid="hero-deck">
            A practical reference for building a connected pirate haven, balancing its people and
            production, and preparing ships for the Seven Seas.
          </p>
          <div aria-label="Start exploring" className="home-hero__actions">
            {heroActions.map((action, index) => (
              <ButtonLink
                data-testid="hero-action"
                href={action.href}
                key={action.href}
                variant={index === 0 ? 'primary' : 'secondary'}
              >
                {action.label}
              </ButtonLink>
            ))}
          </div>
          <div className="home-hero__release-review" data-testid="hero-release-review">
            <dl>
              <div>
                <dt>{heroReleaseReview.release.label}</dt>
                <dd>
                  <time dateTime={heroReleaseReview.release.date}>
                    {heroReleaseReview.release.displayDate}
                  </time>
                </dd>
              </div>
              <div>
                <dt>{heroReleaseReview.reviews.label}</dt>
                <dd>
                  <strong>{heroReleaseReview.reviews.sentiment}</strong>
                  {' · '}
                  {heroReleaseReview.reviews.positivePercent}% of{' '}
                  {heroReleaseReview.reviews.total.toLocaleString('en-US')}
                </dd>
              </div>
            </dl>
            <p>
              <a href={heroReleaseReview.source.href} rel="noreferrer">
                {heroReleaseReview.source.label}
              </a>
              {' · Checked '}
              <time dateTime={heroReleaseReview.checked.date}>
                {heroReleaseReview.checked.displayDate}
              </time>
            </p>
          </div>
          <ul aria-label="Corsair Cove highlights" className="home-hero__facts">
            {heroFacts.map((fact) => <li data-testid="hero-fact" key={fact}>{fact}</li>)}
          </ul>
          <p className="home-hero__media-label">Official Corsair Cove media</p>
        </div>
        <MediaFigure
          alt={heroMedia.alt}
          fetchPriority="high"
          fill
          height={heroMedia.height}
          priority
          sizes={heroMedia.sizes}
          src={heroMedia.src}
          width={heroMedia.width}
        />
      </div>
    </section>
  )
}

export default WikiHero
