import { $state } from 'fict'
import { useClipboard } from '@fictjs/hooks'
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_text,
  tableFeatures,
} from '@tanstack/table-core'
import { useTable } from '@/lib/hooks/use-table'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { ArrowUpDown, ChevronDownIcon, MoreHorizontalIcon } from '@/lib/example-icons'

type Payment = { id: string; status: 'success' | 'processing' | 'failed'; email: string; amount: number }
const payments: Payment[] = [
  { id: 'm5gr84i9', status: 'success', email: 'ken99@example.com', amount: 316 },
  { id: '3u1reuv4', status: 'success', email: 'Abe45@example.com', amount: 242 },
  { id: 'derv1ws0', status: 'processing', email: 'Monserrat44@example.com', amount: 837 },
  { id: '5kma53ae', status: 'success', email: 'Silas22@example.com', amount: 874 },
  { id: 'bhqecj4p', status: 'failed', email: 'carmella@example.com', amount: 721 },
]

const text = {
  all: 'Select all',
  row: 'Select row',
  open: 'Open menu',
  copied: 'Copied',
  failed: 'Copy failed',
  dir: 'ltr',
  status: 'Status',
  email: 'Email',
  amount: 'Amount',
  filter: 'Filter emails...',
  columns: 'Columns',
  actions: 'Actions',
  copyId: 'Copy payment ID',
  customer: 'View customer',
  details: 'View payment details',
  empty: 'No results.',
  of: 'of',
  selected: 'row(s) selected.',
  previous: 'Previous',
  next: 'Next',
  states: { success: 'Success', processing: 'Processing', failed: 'Failed' },
} as const

const features = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { text: sortFn_text },
})
const helper = createColumnHelper<typeof features, Payment>()
const columns = helper.columns([
  helper.accessor('status', {}),
  helper.accessor('email', { filterFn: 'includesString', sortFn: 'text' }),
  helper.accessor('amount', {}),
])
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

function PaymentActions(props: { id: string; text: typeof text; onCopy: (id: string) => void }) {
  return (
    <DropdownMenu dir={props.text.dir}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-xs" aria-label={props.text.open}>
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{props.text.actions}</DropdownMenuLabel>
        <DropdownMenuItem
          onSelect={() => {
            props.onCopy(props.id)
          }}
        >
          {props.text.copyId}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>{props.text.customer}</DropdownMenuItem>
        <DropdownMenuItem>{props.text.details}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function DataTableDemoExample() {
  const table = useTable({ features, data: payments, columns, getRowId: row => row.id })
  const email = table.getColumn('email')!
  const clipboard = useClipboard()
  let copyFailed = $state(false)
  async function copy(id: string) {
    copyFailed = !(await clipboard.copy(id))
  }
  const isRowSelected = (row: Payment) => table.getRow(row.id).getIsSelected()
  const displayColumns = (): DataTableColumn<Payment>[] => {
    const items: DataTableColumn<Payment>[] = [
      {
        key: 'select',
        header: () => (
          <Checkbox
            aria-label={text.all}
            disabled={!table.getRowModel().rows.length}
            checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() ? 'indeterminate' : false)}
            onCheckedChange={value => table.toggleAllPageRowsSelected(value === true)}
          />
        ),
        cell: row => (
          <Checkbox
            aria-label={text.row}
            checked={table.getRow(row.id).getIsSelected()}
            onCheckedChange={value => table.getRow(row.id).toggleSelected(value === true)}
          />
        ),
      },
      { key: 'status', header: text.status, cell: row => text.states[row.status] },
      {
        key: 'email',
        sortDirection:
          email.getIsSorted() === 'asc' ? 'ascending' : email.getIsSorted() === 'desc' ? 'descending' : 'none',
        header: () => (
          <Button variant="ghost" onClick={() => email.toggleSorting(email.getIsSorted() === 'asc')}>
            {text.email} <ArrowUpDown />
          </Button>
        ),
        cell: row => (
          <span class="lowercase" dir="ltr">
            {row.email}
          </span>
        ),
      },
      {
        key: 'amount',
        header: text.amount,
        class: 'text-end font-medium',
        cell: row => <span dir="ltr">{currency.format(row.amount)}</span>,
      },
      {
        key: 'actions',
        header: '',
        cell: row => <PaymentActions id={row.id} text={text} onCopy={copy} />,
      },
    ]
    return items.filter(item => table.state.columnVisibility[String(item.key)] !== false)
  }

  return (
    <div class="grid w-full min-w-0 gap-4" dir={text.dir}>
      <div class="flex items-center gap-2">
        <Input
          aria-label={text.filter}
          placeholder={text.filter}
          class="min-w-0 max-w-sm"
          value={String(email.getFilterValue() ?? '')}
          onInput={event => {
            email.setFilterValue(event.currentTarget.value)
            table.firstPage()
          }}
        />
        <DropdownMenu dir={text.dir}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" class="ms-auto">
              {text.columns}
              <ChevronDownIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {(['status', 'email', 'amount'] as const).map(key => (
              <DropdownMenuCheckboxItem
                key={key}
                checked={table.getColumn(key)!.getIsVisible()}
                closeOnSelect={false}
                onCheckedChange={value => table.getColumn(key)!.toggleVisibility(value === true)}
              >
                {text[key]}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <DataTable
        columns={displayColumns()}
        data={table.getRowModel().rows.map(row => row.original)}
        isRowSelected={isRowSelected}
        emptyText={text.empty}
      />
      <div class="flex flex-wrap items-center gap-2 text-sm">
        <output class="me-auto text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} {text.of} {table.getFilteredRowModel().rows.length}{' '}
          {text.selected}
        </output>
        <Button variant="outline" size="sm" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>
          {text.previous}
        </Button>
        <Button variant="outline" size="sm" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
          {text.next}
        </Button>
      </div>
      <span role="status" class="sr-only">
        {clipboard.copied() ? text.copied : copyFailed ? text.failed : ''}
      </span>
    </div>
  )
}
