import type { ReactNode } from 'react'

export type DataTableColumn<T> = {
  accessor: (row: T) => ReactNode
  header: ReactNode
  id: string
}

type DataTableProps<T> = {
  caption: string
  columns: DataTableColumn<T>[]
  rows: T[]
}

export function DataTable<T>({ caption, columns, rows }: DataTableProps<T>) {
  return (
    <div aria-label={`${caption} table`} className="ui-data-table-scroll" role="region" tabIndex={0}>
      <table className="ui-data-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => <th key={column.id} scope="col">{column.header}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((column) => <td key={column.id}>{column.accessor(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable
