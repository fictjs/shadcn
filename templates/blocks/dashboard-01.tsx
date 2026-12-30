import {
  columnFilteringFeature, columnVisibilityFeature, createColumnHelper, createFilteredRowModel,
  createPaginatedRowModel, createSortedRowModel, filterFn_includesString, rowPaginationFeature,
  rowSelectionFeature, rowSortingFeature, tableFeatures,
} from '@tanstack/table-core'
import { untrack } from 'fict'
import { createSignal } from 'fict/advanced'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartLegend, ChartPlot } from '@/components/ui/chart'
import { Checkbox } from '@/components/ui/checkbox'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerPortal, DrawerTitle } from '@/components/ui/drawer'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuPortal, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger,
} from '@/components/ui/sidebar'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { moveItem, useSortable } from '@/lib/hooks/use-sortable'
import { FlexRender, useTable } from '@/lib/hooks/use-table'
import {
  ArrowDownIcon,
  ArrowUpDown,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GripVerticalIcon,
} from '@/lib/example-icons'

const visits = [
  { label: 'Jan', desktop: 108, mobile: 89 }, { label: 'Feb', desktop: 252, mobile: 165 },
  { label: 'Mar', desktop: 169, mobile: 218 }, { label: 'Apr', desktop: 308, mobile: 198 },
  { label: 'May', desktop: 260, mobile: 234 }, { label: 'Jun', desktop: 392, mobile: 261 },
]
const chart = {
  desktop: { label: 'Desktop', color: 'var(--chart-1)' },
  mobile: { label: 'Mobile', color: 'var(--chart-2)' },
}

function Analytics() {
  const period = createSignal(6)
  const visible = () => visits.slice(-period())
  const total = () => visible().reduce((sum, row) => sum + row.desktop + row.mobile, 0)
  return (
    <div class="grid min-w-0 gap-4">
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Total revenue', '$12,480', '+12.5%'], ['New customers', '1,234', '+8.2%'],
          ['Active accounts', '4,970', '+4.1%'], ['Retention', '94%', '−0.3%'],
        ].map(metric => (
          <Card key={metric[0]} class="bg-linear-to-b from-card to-muted/40">
            <CardHeader><CardDescription>{metric[0]}</CardDescription></CardHeader>
            <CardContent class="flex items-center justify-between gap-3 py-4">
              <strong class="text-2xl tracking-tight tabular-nums">{metric[1]}</strong>
              <Badge variant="outline">{metric[2]}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader class="flex flex-wrap justify-between gap-3">
          <div>
            <CardTitle>Visitors</CardTitle>
            <CardDescription>{total()} visits in the last {period()} months</CardDescription>
          </div>
          <NativeSelect aria-label="Chart period" value={period()} onChange={event => period(Number(event.currentTarget.value))}>
            <NativeSelectOption value="6">Last 6 months</NativeSelectOption>
            <NativeSelectOption value="3">Last 3 months</NativeSelectOption>
          </NativeSelect>
        </CardHeader>
        <CardContent class="py-4">
          <ChartContainer class="border-0 p-0" config={chart}>
            <ChartPlot type="area" label="Visitors by device" data={visible} gradient stacked tooltip />
            <ChartLegend />
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}

type Report = { id: string; title: string; status: string; reviewer: string; target: number }
const initial: Report[] = [
  { id: 'intro', title: 'Introduction', status: 'Done', reviewer: 'Taylor', target: 12 },
  { id: 'scope', title: 'Project scope', status: 'Review', reviewer: 'Dana', target: 8 },
  { id: 'plan', title: 'Delivery plan', status: 'Draft', reviewer: 'Jordan', target: 15 },
  { id: 'launch', title: 'Launch checklist', status: 'Review', reviewer: 'Alex', target: 11 },
  { id: 'budget', title: 'Budget', status: 'Done', reviewer: 'Taylor', target: 5 },
  { id: 'risks', title: 'Risk register', status: 'Draft', reviewer: 'Alex', target: 9 },
  { id: 'terms', title: 'Payment terms', status: 'Review', reviewer: 'Sam', target: 4 },
  { id: 'research', title: 'Market research', status: 'Done', reviewer: 'Dana', target: 22 },
]
const features = tableFeatures({
  columnFilteringFeature, columnVisibilityFeature, rowPaginationFeature, rowSelectionFeature, rowSortingFeature,
  filteredRowModel: createFilteredRowModel(), paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(), filterFns: { includesString: filterFn_includesString },
})
const column = createColumnHelper<typeof features, Report>()
function reportColumns(edit: (report: Report) => void) {
  return column.columns([
    column.accessor('title', {
      header: 'Section', filterFn: 'includesString', enableHiding: false,
      cell: context => {
        const title = context.getValue()
        return <Button variant="link" class="h-auto p-0" onClick={() => edit(context.row.original)}>{title}</Button>
      },
    }),
    column.accessor('status', { header: 'Status', cell: context => <Badge variant="outline">{context.getValue()}</Badge> }),
    column.accessor('reviewer', { header: 'Reviewer' }),
    column.accessor('target', { header: 'Target' }),
  ])
}

function Reports() {
  const data = createSignal(initial)
  const editing = createSignal<Report | null>(null)
  const open = () => editing() !== null
  const columns = untrack(() => reportColumns(report => editing(report)))
  const table = useTable(() => ({
    features, columns, data: data(), getRowId: row => row.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
    autoResetPageIndex: false,
  }))
  const rows = () => table.getRowModel().rows
  const visibleIds = () => rows().map(row => row.id)
  const sorted = () => table.state.sorting.length > 0
  const sortable = useSortable({
    ids: visibleIds,
    disabled: sorted,
    label: id => data().find(item => item.id === id)?.title ?? id,
    onMove(from, to) {
      data(moveItem(data(), item => item.id, from, to, visibleIds()))
    },
  })
  const count = () => table.getFilteredSelectedRowModel().rows.length
  const pageCount = () => Math.max(1, table.getPageCount())
  function save(event: SubmitEvent) {
    event.preventDefault()
    const form = new FormData(event.currentTarget as HTMLFormElement)
    const report = editing()
    const title = String(form.get('title') ?? '').trim()
    if (!report || !title) return
    const next = { ...report, title, status: String(form.get('status')), reviewer: String(form.get('reviewer')), target: Number(form.get('target')) }
    data(data().map(row => row.id === next.id ? next : row))
    table.firstPage()
    editing(null)
  }
  return (
    <section class="grid min-w-0 grid-cols-1 gap-4" aria-label="Report sections">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <Input type="search" class="max-w-xs" aria-label="Filter sections" placeholder="Find a section"
          onInput={event => { table.getColumn('title')?.setFilterValue(event.currentTarget.value); table.firstPage() }} />
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline" size="sm">Columns</Button></DropdownMenuTrigger>
          <DropdownMenuPortal>
            <DropdownMenuContent align="end">
              {table.getAllLeafColumns().filter(col => col.getCanHide()).map(col => (
                <DropdownMenuCheckboxItem key={col.id} checked={col.getIsVisible()}
                  onCheckedChange={value => col.toggleVisibility(value === true)}>
                  {String(col.columnDef.header)}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenuPortal>
        </DropdownMenu>
      </div>
      <div class="min-w-0 overflow-hidden rounded-md border">
        <Table aria-label="Sections">
          <TableHeader class="bg-muted">
            <TableRow>
              <TableHead class="w-10"><span class="sr-only">Reorder</span></TableHead>
              <TableHead class="w-10">
                <Checkbox aria-label="Select page" checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() ? 'indeterminate' : false)}
                  onCheckedChange={value => table.toggleAllPageRowsSelected(value === true)} />
              </TableHead>
              {table.getVisibleLeafColumns().map(col => (
                <TableHead key={col.id} aria-sort={col.getIsSorted() === 'asc' ? 'ascending' : col.getIsSorted() === 'desc' ? 'descending' : 'none'}>
                  <Button variant="ghost" size="sm" onClick={() => col.toggleSorting()}>
                    {String(col.columnDef.header)}
                    {col.getIsSorted() === 'asc' ? <ArrowUpIcon size={16} /> : col.getIsSorted() ? <ArrowDownIcon size={16} /> : <ArrowUpDown size={16} />}
                  </Button>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody data-sortable-list="">
            {rows().map(row => {
              const handle = sortable.handle(row.id)
              return (
                <TableRow key={row.id} data-sortable-id={row.id} data-state={row.getIsSelected() ? 'selected' : undefined}
                  class={sortable.over() === row.id ? 'ring-2 ring-inset ring-ring' : undefined}>
                  <TableCell>
                    <button type="button" class="grid size-8 touch-none place-items-center rounded-md hover:bg-muted disabled:opacity-40"
                      aria-label={'Move ' + row.original.title} aria-pressed={sortable.active() === row.id}
                      disabled={sorted() || rows().length < 2} {...handle}><GripVerticalIcon class="pointer-events-none size-4" /></button>
                  </TableCell>
                  <TableCell>
                    <Checkbox aria-label={'Select ' + row.original.title} checked={row.getIsSelected()}
                      onCheckedChange={value => row.toggleSelected(value === true)} />
                  </TableCell>
                  {row.getVisibleCells().map(cell => (
                    <TableCell key={cell.id}><FlexRender cell={cell} /></TableCell>
                  ))}
                </TableRow>
              )
            })}
            {!rows().length && (
              <TableRow><TableCell class="h-24 text-center" colSpan={table.getVisibleLeafColumns().length + 2}>No results</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <p class="text-xs text-muted-foreground">
        {sorted() ? 'Clear column sorting to reorder.' : 'Drag a handle or press Space, use arrow keys, then press Space again.'}
      </p>
      <span class="sr-only" role="status">{sortable.status()}</span>
      <div class="flex flex-wrap items-center justify-between gap-3 text-sm">
        <output>{count()} of {table.getFilteredRowModel().rows.length} selected</output>
        <div class="flex items-center gap-2">
          <NativeSelect size="sm" aria-label="Rows per page" value={table.state.pagination.pageSize}
            onChange={event => table.setPageSize(Number(event.currentTarget.value))}>
            <NativeSelectOption value="5">5</NativeSelectOption>
            <NativeSelectOption value="10">10</NativeSelectOption>
          </NativeSelect>
          Page {table.state.pagination.pageIndex + 1} of {pageCount()}
          <Button aria-label="Previous page" size="icon-sm" variant="outline" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}><ChevronLeftIcon class="size-4 rtl:rotate-180" /></Button>
          <Button aria-label="Next page" size="icon-sm" variant="outline" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}><ChevronRightIcon class="size-4 rtl:rotate-180" /></Button>
        </div>
      </div>
      <Drawer direction="right" open={open} onOpenChange={(next: boolean) => { if (!next) editing(null) }}>
        <DrawerPortal>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Edit section</DrawerTitle>
              <DrawerDescription>Update the report outline.</DrawerDescription>
            </DrawerHeader>
            <form class="grid gap-5" onSubmit={save}>
              <Label class="grid gap-2">Section name <Input name="title" required pattern={'.*\\S.*'} defaultValue={editing()?.title} /></Label>
              <Label class="grid gap-2">Reviewer <Input name="reviewer" required defaultValue={editing()?.reviewer} /></Label>
              <Label class="grid gap-2">Target <Input name="target" type="number" min="1" required defaultValue={editing()?.target} /></Label>
              <Label class="grid gap-2">Status
                <NativeSelect name="status" value={editing()?.status}>
                  {['Draft', 'Review', 'Done'].map(status => <NativeSelectOption key={status} value={status}>{status}</NativeSelectOption>)}
                </NativeSelect>
              </Label>
              <Button type="submit">Save changes</Button>
              <DrawerClose asChild><Button type="button" variant="outline">Cancel</Button></DrawerClose>
            </form>
          </DrawerContent>
        </DrawerPortal>
      </Drawer>
    </section>
  )
}

export function Dashboard01Block() {
  const section = createSignal('Dashboard')
  const mobile = createSignal(false)
  return (
    <SidebarProvider openMobile={mobile} onOpenMobileChange={value => mobile(value)}>
      <Sidebar position="sticky" variant="inset">
        <SidebarHeader class="p-5 text-lg font-semibold tracking-tight">Orbit Studio</SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>
              {['Dashboard', 'Analytics', 'Reports'].map(name => (
                <SidebarMenuItem key={name}>
                  <SidebarMenuButton isActive={section() === name} onClick={() => { section(name); mobile(false) }}>
                    {name}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter class="p-4 text-sm">Taylor Chen</SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header class="flex h-14 items-center gap-3 border-b px-4"><SidebarTrigger /><h1>{section()}</h1></header>
        <div class="grid gap-6 p-4 lg:p-6">
          <div hidden={section() === 'Reports'} class="min-w-0"><Analytics /></div>
          <div hidden={section() === 'Analytics'} class="min-w-0"><Reports /></div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
