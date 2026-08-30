import { Badge } from '@/components/ui/badge'
import { MediaFigure } from '@/components/ui/media-figure'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table'
import {
  buildingRows,
  goldenCityChecklist,
  populationRows,
  resourceRows,
  tradingRows,
  structuredPreviewMedia,
  type PreviewRow,
  type SizedHomeMedia,
} from '@/content/home'


function PreviewMedia({ media }: Readonly<{ media: SizedHomeMedia }>) {
  return (
    <div className="home-preview-media">
      <MediaFigure
        alt={media.alt}
        height={media.height}
        sizes={media.sizes}
        src={media.src}
        width={media.width}
      />
    </div>
  )
}

const columns: DataTableColumn<PreviewRow>[] = [
  { id: 'name', header: 'Subject', accessor: (row) => row.name },
  { id: 'detail', header: 'What is verified', accessor: (row) => row.detail },
]

export function BuildingsPreview() {
  return (
    <section className="home-module" data-module="buildings" data-testid="home-module" id="buildings">
      <div className="home-module__inner home-preview">
        <div className="home-section-heading">
          <p className="home-eyebrow">Buildings preview</p>
          <h2>Five checks before a building can keep working</h2>
          <p>Trace the operating chain before adding more production or another route.</p>
          <PreviewMedia media={structuredPreviewMedia.buildings} />
        </div>
        <DataTable caption="Building operation checks" columns={columns} rows={buildingRows} />
      </div>
    </section>
  )
}

export function PopulationPreview() {
  return (
    <section
      className="home-module home-population"
      data-module="population"
      data-testid="home-module"
      id="population"
    >
      <div className="home-module__inner">
        <div className="home-section-heading">
          <p className="home-eyebrow">Population preview</p>
          <h2>Three measures, three different questions</h2>
          <p>Do not treat empty housing, total population, and free workers as one number.</p>
          <PreviewMedia media={structuredPreviewMedia.population} />
        </div>
        <div className="home-entity-grid">
          {populationRows.map((row) => (
            <article key={row.name}>
              <h3>{row.name}</h3>
              <p>{row.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function TradingPreview() {
  return (
    <section className="home-module" data-module="trading" data-testid="home-module" id="trading">
      <div className="home-module__inner home-preview home-preview--compact">
        <div className="home-section-heading">
          <p className="home-eyebrow">Trading preview</p>
          <h2>Trading Post and Trade Pier are different systems</h2>
          <p>One sells stored resources for Coins; the other supports ships.</p>
          <PreviewMedia media={structuredPreviewMedia.trading} />
        </div>
        <DataTable caption="Trading system comparison" columns={columns} rows={tradingRows} />
      </div>
    </section>
  )
}

export function ResourcesPreview() {
  return (
    <section
      className="home-module"
      data-module="resources"
      data-testid="home-module"
      id="resources"
    >
      <div className="home-module__inner home-preview">
        <div className="home-section-heading">
          <p className="home-eyebrow">Resources preview</p>
          <h2>Read every stockpile by its role in the chain</h2>
          <p>Visible island inventory does not replace the routes and storage that deliver an input.</p>
          <PreviewMedia media={structuredPreviewMedia.resources} />
        </div>
        <DataTable caption="Resource roles" columns={columns} rows={resourceRows} />
      </div>
    </section>
  )
}

export function GoldenCityPreview() {
  return (
    <section
      className="home-module home-golden-city"
      data-module="golden-city"
      data-testid="home-module"
      id="golden-city"
    >
      <div className="home-module__inner home-golden-city__grid">
        <div className="home-section-heading">
          <p className="home-eyebrow">Golden City preview</p>
          <h2>Prepare for a later Seven Seas region</h2>
          <p>
            Official Seven Seas material identifies the Golden City as a Ring 3 region. No single
            universal route, ship, Crew minimum, or entry cost is asserted here.
          </p>
          <PreviewMedia media={structuredPreviewMedia['golden-city']} />
          <Badge tone="warning">Verified preparation only</Badge>
        </div>
        <ol className="home-checklist">
          {goldenCityChecklist.map((item) => <li key={item}>{item}</li>)}
        </ol>
      </div>
    </section>
  )
}
