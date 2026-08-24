'use client'

import { useState } from 'react'

import { ButtonLink } from '@/components/ui/button-link'
import { MediaFigure } from '@/components/ui/media-figure'
import { officialMedia } from '@/content/home'

export function OfficialMedia() {
  const [isPlaying, setIsPlaying] = useState(false)

  return (
    <section
      className="home-module home-official-media"
      data-module="official-media"
      data-testid="home-module"
    >
      <div className="home-module__inner home-official-media__grid">
        <div className="home-section-heading">
          <p className="home-eyebrow">Official media</p>
          <h2>See the haven and the Seven Seas</h2>
          <p>
            Watch the official announcement trailer for a direct look at vertical building,
            connected production, and ship-based exploration.
          </p>
          <ButtonLink external href={officialMedia.watchUrl} variant="secondary">
            Watch on YouTube
          </ButtonLink>
        </div>
        <div className="home-trailer">
          {isPlaying ? (
            <iframe
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              src={officialMedia.embedUrl}
              title={officialMedia.embedTitle}
            />
          ) : (
            <>
              <MediaFigure
                alt={officialMedia.poster.alt}
                height={officialMedia.poster.height}
                sizes={officialMedia.poster.sizes}
                src={officialMedia.poster.src}
                width={officialMedia.poster.width}
              />
              <button
                aria-label="Play official trailer"
                className="home-trailer__play"
                onClick={() => setIsPlaying(true)}
                type="button"
              >
                <span aria-hidden="true">▶</span>
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

export default OfficialMedia
