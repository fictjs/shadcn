import { createColumnHelper, createPaginatedRowModel, rowPaginationFeature, tableFeatures } from '@tanstack/table-core'
import { FlexRender, useTable } from '@/lib/hooks/use-table'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const features = tableFeatures({ rowPaginationFeature, paginatedRowModel: createPaginatedRowModel() })
const data = [
  { name: 'Anita', role: 'Owner' },
  { name: 'Elias', role: 'Editor' },
  { name: 'Lin', role: 'Viewer' },
]
const helper = createColumnHelper<typeof features, (typeof data)[number]>()
const columns = helper.columns([
  helper.accessor('name', { cell: context => context.getValue() }),
  helper.accessor('role', { cell: context => context.getValue() }),
])

export default function UseTableDemoExample() {
  const table = useTable({
    features, columns, data, getRowId: row => row.name,
    initialState: { pagination: { pageIndex: 0, pageSize: 2 } },
  })
  return (
    <div class="grid w-full max-w-md gap-3">
      <Table>
        <TableHeader><TableRow><TableHead>Member</TableHead><TableHead>Role</TableHead></TableRow></TableHeader>
        <TableBody>
          {table.getRowModel().rows.map(row => (
            <TableRow key={row.id}>
              {row.getAllCells().map(cell => <TableCell key={cell.id}><FlexRender cell={cell} /></TableCell>)}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div class="flex items-center justify-end gap-2">
        <output class="me-auto text-sm text-muted-foreground">Page {table.state.pagination.pageIndex + 1}</output>
        <Button size="sm" variant="outline" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>Previous</Button>
        <Button size="sm" variant="outline" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>Next</Button>
      </div>
    </div>
  )
}
