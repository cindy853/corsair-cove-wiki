import { DataTable, type DataTableColumn } from '@/components/ui/data-table'
import { gameFactRows, type PreviewRow } from '@/content/home'

const columns: DataTableColumn<PreviewRow>[] = [
  { id: 'name', header: 'Field', accessor: (row) => row.name },
  { id: 'detail', header: 'Verified detail', accessor: (row) => row.detail },
]

export function GameFacts() {
  return (
    <section className="home-module" data-module="game-facts" data-testid="home-module">
      <div className="home-module__inner home-facts">
        <div className="home-section-heading">
          <p className="home-eyebrow">At a glance</p>
          <h2>Game Facts</h2>
        </div>
        <DataTable caption="Corsair Cove verified overview" columns={columns} rows={gameFactRows} />
      </div>
    </section>
  )
}

export default GameFacts
