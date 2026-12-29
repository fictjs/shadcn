import {
  columnFilteringFeature, columnVisibilityFeature, createColumnHelper, createFilteredRowModel, createPaginatedRowModel, filterFn_includesString,
  rowPaginationFeature, rowSelectionFeature, tableFeatures,
} from '@tanstack/table-core'
import { createSignal } from 'fict/advanced'
import { useTable, FlexRender } from '@/lib/hooks/use-table'

const features = tableFeatures({
  rowPaginationFeature, rowSelectionFeature, columnFilteringFeature, columnVisibilityFeature,
  filteredRowModel: createFilteredRowModel(), paginatedRowModel: createPaginatedRowModel(),
  filterFns: { includesString: filterFn_includesString },
})
type Person = { id: string; name: string }
const helper = createColumnHelper<typeof features, Person>()
const columns = helper.columns([
  helper.accessor('name', { header: 'Name', filterFn: 'includesString', cell: context => context.getValue() }),
])

export default function TableHookFixture() {
  const data = createSignal([{ id: 's', name: 'Sarah' }, { id: 'e', name: 'Elias' }, { id: 't', name: 'Toni' }])
  const table = useTable(() => ({
    features, columns, data: data(), getRowId: row => row.id, initialState: { pagination: { pageIndex: 0, pageSize: 2 } },
  }))
  return (
    <div>
      <button onClick={() => table.nextPage()}>Next</button>
      <button onClick={() => table.firstPage()}>First</button>
      <button onClick={() => data([{ id: 'l', name: 'Lee' }, ...data()])}>Add</button>
      <button onClick={() => data(data().map(row => row.id === 's' ? { ...row, name: 'Sara' } : row))}>Rename</button>
      <input aria-label="Filter" onInput={event => table.getColumn('name')?.setFilterValue(event.currentTarget.value)} />
      <output>{table.state.pagination.pageIndex} / {table.getSelectedRowModel().rows.length}</output>
      <ul>
        {table.getRowModel().rows.map(row => (
          <li key={row.id}><button aria-pressed={row.getIsSelected()} onClick={() => row.toggleSelected()}>
            <FlexRender cell={row.getVisibleCells()[0]} />
          </button></li>
        ))}
      </ul>
    </div>
  )
}
