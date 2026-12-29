import {
  columnFilteringFeature, columnVisibilityFeature, createColumnHelper, createFilteredRowModel, createPaginatedRowModel,
  createSortedRowModel, filterFn_includesString, rowPaginationFeature, rowSelectionFeature, rowSortingFeature, tableFeatures, type RowSelectionState,
} from '@tanstack/table-core'
import { renderToString } from '@fictjs/ssr'
import { createRoot } from 'fict'
import { createSignal } from 'fict/advanced'
import { describe, expect, it, vi } from 'vitest'

import { fictReactivity, FlexRender, useTable } from '../packages/table/src'

const features = tableFeatures({
  columnFilteringFeature, columnVisibilityFeature, rowPaginationFeature, rowSelectionFeature, rowSortingFeature,
  filterFns: { includesString: filterFn_includesString },
  filteredRowModel: createFilteredRowModel(), paginatedRowModel: createPaginatedRowModel(), sortedRowModel: createSortedRowModel(),
})
type Item = { id: string; title: string }
const column = createColumnHelper<typeof features, Item>()
const columns = column.columns([
  column.accessor('title', { header: 'Title', cell: context => context.getValue(), filterFn: 'includesString' }),
  column.accessor('id', { header: 'ID' }),
])
const data: Item[] = [{ id: 'a', title: 'Beta' }, { id: 'b', title: 'Alpha' }, { id: 'c', title: 'Gamma' }]

describe('TanStack Table Fict adapter', () => {
  it('keeps stable selection across a page, sort, filter and column visibility change', () => {
    const root = createRoot(() => useTable({
      features, data, columns, getRowId: row => row.id, initialState: { pagination: { pageIndex: 0, pageSize: 2 } },
    }))
    const table = root.value
    const ids = () => table.getRowModel().rows.map(row => row.id)
    try {
      expect(ids()).toEqual(['a', 'b'])
      const row = table.getRowModel().rows[0]
      expect(renderToString(() => FlexRender({ cell: row.getVisibleCells()[0] }))).toContain('Beta')
      row.toggleSelected(true)
      expect(table.state.rowSelection).toEqual({ a: true })
      table.nextPage()
      expect(ids()).toEqual(['c'])
      table.firstPage()
      table.setSorting([{ id: 'title', desc: false }])
      expect(ids()).toEqual(['b', 'a'])
      table.setColumnFilters([{ id: 'title', value: 'ET' }])
      expect(ids()).toEqual(['a'])
      expect(table.getFilteredSelectedRowModel().rows[0].id).toBe('a')
      table.setColumnVisibility({ id: false })
      expect(table.getRowModel().rows[0].getVisibleCells()).toHaveLength(1)
    } finally {
      root.dispose()
    }
  })

  it('refreshes rows from Fict state and detaches subscriptions on disposal', async () => {
    const rows = createSignal(data)
    const listener = vi.fn()
    const root = createRoot(() => useTable(() => ({ features, data: rows(), columns, getRowId: row => row.id })))
    const table = root.value
    table.store.subscribe(listener)
    const titles = () => table.getRowModel().rows.map(row => row.original.title)
    expect(titles()).toHaveLength(3)
    rows([{ id: 'a', title: 'Updated' }])
    await Promise.resolve()
    expect(titles()).toEqual(['Updated'])
    table.setRowSelection({ a: true })
    await Promise.resolve()
    expect(listener).toHaveBeenCalled()
    root.dispose()
    listener.mockClear()
    table.setRowSelection({})
    await Promise.resolve()
    expect(listener).not.toHaveBeenCalled()
  })

  it('round-trips externally controlled selection without mutating the external atoms', async () => {
    const external = fictReactivity()
    const selection = external.createWritableAtom<RowSelectionState>({})
    const atoms = { rowSelection: selection }
    const root = createRoot(() => useTable({ features, data, columns, atoms, getRowId: row => row.id }))
    try {
      selection.set({ b: true })
      await Promise.resolve()
      expect(root.value.state.rowSelection).toEqual({ b: true })
      root.value.setRowSelection({ a: true })
      await Promise.resolve()
      expect(selection.get()).toEqual({ a: true })
      expect(atoms.rowSelection).toBe(selection)
    } finally {
      root.dispose()
      external.unmount?.()
    }
  })

  it('uses the atom comparator, handles functional updates and cancels deferred work', async () => {
    const bindings = fictReactivity()
    const atom = bindings.createWritableAtom('a', { debugName: 'test', compare: (a, b) => a.toLowerCase() === b.toLowerCase() })
    const listener = vi.fn()
    const scheduled = vi.fn()
    const subscription = atom.subscribe({ next: listener })
    atom.set('A')
    atom.set(value => value + 'b')
    await Promise.resolve()
    expect(atom.get()).toBe('ab')
    expect(listener).toHaveBeenCalledExactlyOnceWith('ab')
    subscription.unsubscribe()
    bindings.schedule(scheduled)
    bindings.unmount?.()
    atom.set('done')
    await Promise.resolve()
    expect(scheduled).not.toHaveBeenCalled()
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
