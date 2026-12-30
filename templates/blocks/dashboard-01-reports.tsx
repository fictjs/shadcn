import {
  columnFilteringFeature, columnVisibilityFeature, createColumnHelper, createFilteredRowModel,
  createPaginatedRowModel, createSortedRowModel, filterFn_includesString, rowPaginationFeature,
  rowSelectionFeature, rowSortingFeature, sortFn_text, tableFeatures,
} from '@tanstack/table-core'
import { useId } from '@fictjs/id'
import { createEffect, onMount, untrack } from 'fict'
import { createSignal } from 'fict/advanced'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ChartContainer, ChartPlot } from '@/components/ui/chart'
import { Checkbox } from '@/components/ui/checkbox'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerPortal, DrawerTitle } from '@/components/ui/drawer'
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { useSonner } from '@/components/ui/sonner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useIsMobile } from '@/lib/hooks/use-mobile'
import { moveItem, useSortable } from '@/lib/hooks/use-sortable'
import { FlexRender, useTable } from '@/lib/hooks/use-table'
import {
  ArrowDownIcon,
  ArrowUpDown,
  ArrowUpIcon,
  CheckCircle2Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  Columns3Icon,
  EllipsisVerticalIcon,
  GripVerticalIcon,
  LoaderIcon,
  PlusIcon,
  StarIcon,
  TrendingUpIcon,
} from '@/lib/example-icons'
import { chart, dashboardTableRows, monthlyVisits } from './dashboard-01-data'

const initial = dashboardTableRows.map(row => ({
  ...row, id: String(row.id), favorite: false, target: Number(row.target), limit: Number(row.limit),
}))
type Report = (typeof initial)[number]
const sectionTypes = [...new Set([...initial.map(row => row.type), 'Executive Summary', 'Technical Approach', 'Design', 'Capabilities', 'Focus Documents'])]

const features = tableFeatures({
  columnFilteringFeature, columnVisibilityFeature, rowPaginationFeature, rowSelectionFeature, rowSortingFeature,
  filteredRowModel: createFilteredRowModel(), paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(), filterFns: { includesString: filterFn_includesString }, sortFns: { text: sortFn_text },
})
const column = createColumnHelper<typeof features, Report>()
type UpdateReport = <Field extends 'target' | 'limit' | 'reviewer'>(id: string, field: Field, value: Report[Field]) => void
const reviewers = ['Eddie Lake', 'Jamik Tashpulatov']

function Amount(props: { report: Report; field: 'target' | 'limit'; update: UpdateReport }) {
  const title = props.field === 'target' ? 'Target' : 'Limit'
  function submit(event: SubmitEvent) {
    event.preventDefault()
    const input = (event.currentTarget as HTMLFormElement).elements.namedItem(props.field) as HTMLInputElement
    if (input.validity.valid) props.update(props.report.id, props.field, input.valueAsNumber)
  }
  return (
    <form onSubmit={submit}>
      <Input type="number" name={props.field} required min={props.field === 'target' ? 1 : 0} max={Number.MAX_SAFE_INTEGER}
        aria-label={title + ' for ' + props.report.header} defaultValue={props.report[props.field]}
        class="h-8 w-20 border-transparent text-end shadow-none hover:bg-input/30 focus-visible:border-input"
        onKeyDown={event => {
          if (event.key === 'Escape') event.currentTarget.value = String(props.report[props.field])
        }}
        onBlur={event => {
          const input = event.currentTarget
          if (input.validity.valid) props.update(props.report.id, props.field, input.valueAsNumber)
          else input.value = String(props.report[props.field])
        }} />
    </form>
  )
}

function reportColumns(edit: (report: Report) => void, update: UpdateReport) {
  return column.columns([
    column.accessor('header', {
      header: 'Header', sortFn: 'text', filterFn: 'includesString', enableHiding: false,
      cell: context => {
        const header = context.getValue()
        return (
          <Button variant="link" class="h-auto p-0" data-section-link={context.row.id} onClick={() => edit(context.row.original)}>
            {context.row.original.favorite && <StarIcon aria-hidden="true" class="size-3 fill-current" />}
            {header}
          </Button>
        )
      },
    }),
    column.accessor('type', {
      header: 'Section Type',
      cell: context => <Badge variant="outline" class="text-muted-foreground">{context.getValue()}</Badge>,
    }),
    column.accessor('status', {
      header: 'Status',
      cell: context => (
        <Badge variant="outline" class="text-muted-foreground">
          {context.getValue() === 'Done' ? <CheckCircle2Icon class="size-3 text-green-600" /> : <LoaderIcon class="size-3" />}
          {context.getValue()}
        </Badge>
      ),
    }),
    column.accessor('target', {
      header: 'Target', cell: context => <Amount report={context.row.original} field="target" update={update} />,
    }),
    column.accessor('limit', {
      header: 'Limit', cell: context => <Amount report={context.row.original} field="limit" update={update} />,
    }),
    column.accessor('reviewer', {
      header: 'Reviewer',
      cell: context => {
        const report = context.row.original
        if (report.reviewer !== 'Assign reviewer') return report.reviewer
        return (
          <Select onValueChange={reviewer => update(report.id, 'reviewer', reviewer)}>
            <SelectTrigger aria-label={'Reviewer for ' + report.header} size="sm" class="w-40">
              <SelectValue placeholder="Assign reviewer" />
            </SelectTrigger>
            <SelectContent>
              {reviewers.map(name => <SelectItem key={name} value={name}>{name}</SelectItem>)}
            </SelectContent>
          </Select>
        )
      },
    }),
  ])
}

type ReportActions = {
  show: (report: Report, remove: boolean) => void
  duplicate: (report: Report) => void
  favorite: (report: Report, favorite: boolean) => void
}

function SectionActions(props: { report: Report; actions: ReportActions }) {
  let openingDialog = false
  function show(remove: boolean) {
    openingDialog = true
    props.actions.show(props.report, remove)
  }
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" data-section-action={props.report.id} aria-label={'Actions for ' + props.report.header}>
          <EllipsisVerticalIcon class="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onCloseAutoFocus={event => {
        if (openingDialog) event.preventDefault()
        openingDialog = false
      }}>
        <DropdownMenuItem onSelect={() => show(false)}>Edit</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => props.actions.duplicate(props.report)}>Make a copy</DropdownMenuItem>
        <DropdownMenuCheckboxItem checked={props.report.favorite}
          onCheckedChange={value => props.actions.favorite(props.report, value === true)}>Favorite</DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => show(true)}>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ReportChoice(props: { label: string; name: string; value?: string; options: string[] }) {
  const id = useId()
  const choices = () => [...new Set([...(props.value ? [props.value] : []), ...props.options])]
  return (
    <Field>
      <FieldLabel for={id()}>{props.label}</FieldLabel>
      <Select name={props.name} defaultValue={props.value} required>
        <SelectTrigger id={id()} class="w-full min-w-0"><SelectValue /></SelectTrigger>
        <SelectContent>
          {choices().map(option => <SelectItem key={option} value={option}>{option}</SelectItem>)}
        </SelectContent>
      </Select>
    </Field>
  )
}

function ReportForm(props: { report: Report | null; save: (event: SubmitEvent) => void }) {
  const id = useId()
  return (
    <form class="grid min-w-0 grid-cols-1 gap-5 p-1" onSubmit={props.save}>
      <FieldGroup class="gap-4">
        <Field>
          <FieldLabel for={id() + '-header'}>Header</FieldLabel>
          <Input id={id() + '-header'} name="header" required pattern={'.*\\S.*'} defaultValue={props.report?.header} />
        </Field>
        <div class="grid grid-cols-2 gap-3">
          <ReportChoice name="type" label="Type" value={props.report?.type} options={sectionTypes} />
          <ReportChoice name="status" label="Status" value={props.report?.status} options={['Done', 'In Process', 'In Progress', 'Not Started']} />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel for={id() + '-target'}>Target</FieldLabel>
            <Input id={id() + '-target'} name="target" type="number" min="1" max={Number.MAX_SAFE_INTEGER} required defaultValue={props.report?.target} />
          </Field>
          <Field>
            <FieldLabel for={id() + '-limit'}>Limit</FieldLabel>
            <Input id={id() + '-limit'} name="limit" type="number" min="0" max={Number.MAX_SAFE_INTEGER} required defaultValue={props.report?.limit} />
          </Field>
        </div>
        <ReportChoice name="reviewer" label="Reviewer" value={props.report?.reviewer} options={[...reviewers, 'Emily Whalen', 'Assign reviewer']} />
      </FieldGroup>
      <DrawerFooter class="flex-col gap-2 p-0 sm:flex-col">
        <Button type="submit">{props.report?.id === '' ? 'Create section' : 'Save changes'}</Button>
        <DrawerClose asChild><Button type="button" variant="outline">Cancel</Button></DrawerClose>
      </DrawerFooter>
    </form>
  )
}

const reportViews = [
  { value: 'outline', label: 'Outline' },
  { value: 'past-performance', label: 'Past Performance', count: 3 },
  { value: 'key-personnel', label: 'Key Personnel', count: 2 },
  { value: 'focus-documents', label: 'Focus Documents' },
]

const noReports = () => 'No results'

export interface ReportControls {
  show(view: 'outline' | 'past-performance' | 'key-personnel' | 'focus-documents'): void
  add(): void
  search(): void
  columns(): void
}

export function Reports(props: { onReady?: (controls?: ReportControls) => void }) {
  const mobile = useIsMobile()
  const data = createSignal(initial)
  const view = createSignal('outline')
  const columnsOpen = createSignal(false)
  const editing = createSignal<Report | null>(null)
  const deleting = createSignal<Report | null>(null)
  const open = () => editing() !== null
  const confirming = () => deleting() !== null
  const { toast } = useSonner()
  const update: UpdateReport = (id, field, value) => {
    const current = data().find(row => row.id === id)
    if (!current || current[field] === value) return
    data(data().map(row => row.id === id ? { ...row, [field]: value } : row))
    toast.success('Saved ' + current.header)
  }
  onMount(() => {
    props.onReady?.({
      show: value => view(value),
      add,
      search() {
        view('outline')
        requestAnimationFrame(() => root?.querySelector<HTMLInputElement>('input[type="search"]')?.focus())
      },
      columns() {
        view('outline')
        requestAnimationFrame(() => {
          if (!root?.isConnected) return
          root.querySelector<HTMLButtonElement>('[data-columns]')?.focus()
          columnsOpen(true)
        })
      },
    })
    return () => props.onReady?.()
  })
  let serial = 0
  const nextId = () => 'local-' + ++serial
  let root: HTMLElement | null = null
  let origin: { id: string; index: number; action?: boolean } | undefined
  function add() {
    origin = { id: '', index: 0 }
    editing({ id: '', header: '', favorite: false, type: 'Narrative', status: 'Not Started', target: 1, limit: 0, reviewer: 'Assign reviewer' })
  }
  function edit(report: Report) {
    origin = { id: report.id, index: rows().findIndex(row => row.id === report.id) }
    editing(report)
  }
  const actions: ReportActions = {
    show(report, remove) {
      origin = { id: report.id, index: rows().findIndex(row => row.id === report.id), action: true }
      if (remove) deleting(report)
      else editing(report)
    },
    duplicate(report) {
      const copy = { ...report, id: nextId(), header: report.header + ' (copy)', favorite: false }
      data(data().flatMap(row => row.id === report.id ? [row, copy] : [row]))
      toast.success('Copied ' + report.header)
    },
    favorite(report, favorite) {
      data(data().map(row => row.id === report.id ? { ...row, favorite } : row))
    },
  }
  function remove() {
    const report = deleting()
    if (!report) return
    table.getRow(report.id).toggleSelected(false)
    data(data().filter(row => row.id !== report.id))
    deleting(null)
  }
  function restoreFocus(event: Event) {
    if (!origin || !root?.isConnected || open() || confirming()) return
    const { id, index, action } = origin
    origin = undefined
    if (!id) {
      event.preventDefault()
      root.querySelector<HTMLButtonElement>('[data-add-section]')?.focus()
      return
    }
    // Sorting and filtering can move the edited row or remove it from this page.
    const attribute = action ? 'data-section-action' : 'data-section-link'
    const links = Array.from(root.querySelectorAll<HTMLButtonElement>('[' + attribute + ']'))
    const target = links.find(link => link.getAttribute(attribute) === id)
      ?? links[Math.min(index, links.length - 1)]
      ?? root.querySelector<HTMLInputElement>('input[type="search"]')
    if (target) {
      event.preventDefault()
      target.focus()
    }
  }
  const columns = untrack(() => reportColumns(edit, update))
  const table = useTable(() => ({
    features, columns, data: data(), getRowId: row => row.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
    autoResetPageIndex: false,
  }))
  createEffect(() => {
    const last = Math.max(0, table.getPageCount() - 1)
    if (table.state.pagination.pageIndex > last) table.setPageIndex(last)
  })
  const rows = () => table.getRowModel().rows
  const visibleIds = () => rows().map(row => row.id)
  const sorted = () => table.state.sorting.length > 0
  const sortable = useSortable({
    ids: visibleIds,
    disabled: sorted,
    label: id => data().find(item => item.id === id)?.header ?? id,
    onMove(from, to) {
      data(moveItem(data(), item => item.id, from, to, visibleIds()))
    },
  })
  const count = () => table.getFilteredSelectedRowModel().rows.length
  const pageSize = () => String(table.state.pagination.pageSize)
  const pageCount = () => Math.max(1, table.getPageCount())
  function save(event: SubmitEvent) {
    event.preventDefault()
    const form = new FormData(event.currentTarget as HTMLFormElement)
    const report = editing()
    const header = String(form.get('header') ?? '').trim()
    if (!report || !header) return
    const next = {
      ...report, header, type: String(form.get('type')), status: String(form.get('status')),
      reviewer: String(form.get('reviewer')), target: Number(form.get('target')), limit: Number(form.get('limit')),
    }
    if (!next.id) {
      next.id = nextId()
      view('outline')
      table.resetColumnFilters()
      table.resetSorting()
      table.firstPage()
      data([next, ...data()])
      origin = { id: next.id, index: 0 }
    } else {
      data(data().map(row => row.id === next.id ? next : row))
    }
    editing(null)
  }
  return (
    <section ref={node => { root = node }} class="grid min-w-0 grid-cols-1 gap-4" aria-label="Report sections">
      <Tabs value={view} onValueChange={value => view(value)} class="min-w-0 gap-2">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <Select value={view} onValueChange={value => view(value)}>
            <SelectTrigger aria-label="View" size="sm" class="w-44 @4xl/main:hidden"><SelectValue /></SelectTrigger>
            <SelectContent>
              {reportViews.map(item => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <TabsList aria-label="Report views" class="hidden @4xl/main:flex">
            {reportViews.map(item => (
              <TabsTrigger key={item.value} value={item.value}>
                {item.label}
                {item.count && <Badge variant="secondary" class="size-5 rounded-full px-1">{item.count}</Badge>}
              </TabsTrigger>
            ))}
          </TabsList>
          <div class="flex flex-wrap items-center gap-2">
            <DropdownMenu open={columnsOpen()} onOpenChange={value => columnsOpen(value)}>
              <DropdownMenuTrigger asChild><Button variant="outline" size="sm" data-columns=""><Columns3Icon class="size-4" />Columns</Button></DropdownMenuTrigger>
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
            <Button variant="outline" size="sm" aria-label="Add Section" data-add-section="" onClick={add}>
              <PlusIcon class="size-4" /><span class="hidden @lg/main:inline">Add Section</span>
            </Button>
          </div>
        </div>
        <TabsContent value="outline" class="grid grid-cols-1 gap-4">
          <Input type="search" class="max-w-xs" aria-label="Filter sections" placeholder="Find a section"
            value={String(table.getColumn('header')?.getFilterValue() ?? '')}
            onInput={event => { table.getColumn('header')?.setFilterValue(event.currentTarget.value); table.firstPage() }} />
          <div class="min-w-0 overflow-hidden rounded-md border">
            <Table aria-label="Sections" dragAndDropHooks={sortable}>
              <TableHeader class="bg-muted">
                <TableRow>
                  <TableHead class="w-10"><span class="sr-only">Reorder</span></TableHead>
                  <TableHead class="w-10">
                    <Checkbox aria-label="Select page" disabled={!rows().length} checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() ? 'indeterminate' : false)}
                      onCheckedChange={value => table.toggleAllPageRowsSelected(value === true)} />
                  </TableHead>
                  {table.getVisibleLeafColumns().map(col => (
                    <TableHead key={col.id} isRowHeader={col.id === 'header'} aria-sort={col.getIsSorted() === 'asc' ? 'ascending' : col.getIsSorted() === 'desc' ? 'descending' : 'none'}>
                      <Button variant="ghost" size="sm" onClick={() => col.toggleSorting()}>
                        {String(col.columnDef.header)}
                        {col.getIsSorted() === 'asc' ? <ArrowUpIcon size={16} /> : col.getIsSorted() ? <ArrowDownIcon size={16} /> : <ArrowUpDown size={16} />}
                      </Button>
                    </TableHead>
                  ))}
                  <TableHead class="w-10"><span class="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody renderEmptyState={noReports}>
                {rows().map(row => {
                  const handle = sortable.handle(row.id)
                  return (
                    <TableRow key={row.id} value={row.original} data-state={row.getIsSelected() ? 'selected' : undefined}
                      class="data-[drop-target=true]:ring-2 data-[drop-target=true]:ring-inset data-[drop-target=true]:ring-ring">
                      <TableCell>
                        <button type="button" class="grid size-8 touch-none place-items-center rounded-md hover:bg-muted disabled:opacity-40"
                          aria-label={'Move ' + row.original.header} aria-pressed={sortable.active() === row.id}
                          disabled={sorted() || rows().length < 2} {...handle}><GripVerticalIcon class="pointer-events-none size-4" /></button>
                      </TableCell>
                      <TableCell>
                        <Checkbox aria-label={'Select ' + row.original.header} checked={row.getIsSelected()}
                          onCheckedChange={value => row.toggleSelected(value === true)} />
                      </TableCell>
                      {row.getVisibleCells().map(cell => (
                        <TableCell key={cell.id}><FlexRender cell={cell} /></TableCell>
                      ))}
                      <TableCell><SectionActions report={row.original} actions={actions} /></TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
          <p class="text-xs text-muted-foreground">
            {sorted() ? 'Clear column sorting to reorder.' : 'Drag a handle or press Space, use arrow keys, then press Space again.'}
          </p>
          <div class="flex flex-wrap items-center justify-between gap-3 text-sm">
            <output class="text-muted-foreground">{count()} of {table.getFilteredRowModel().rows.length} row(s) selected.</output>
            <div class="flex flex-wrap items-center gap-2">
              <span>Rows per page</span>
              <Select value={pageSize} onValueChange={value => table.setPageSize(Number(value))}>
                <SelectTrigger size="sm" class="w-20" aria-label="Rows per page"><SelectValue /></SelectTrigger>
                <SelectContent side="top">
                  {[10, 20, 30, 40, 50].map(size => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <span class="tabular-nums">Page {table.state.pagination.pageIndex + 1} of {pageCount()}</span>
            <div class="flex gap-2">
              <Button aria-label="First page" size="icon-sm" variant="outline" disabled={!table.getCanPreviousPage()} onClick={() => table.firstPage()}><ChevronsLeftIcon class="size-4 rtl:rotate-180" /></Button>
              <Button aria-label="Previous page" size="icon-sm" variant="outline" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}><ChevronLeftIcon class="size-4 rtl:rotate-180" /></Button>
              <Button aria-label="Next page" size="icon-sm" variant="outline" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}><ChevronRightIcon class="size-4 rtl:rotate-180" /></Button>
              <Button aria-label="Last page" size="icon-sm" variant="outline" disabled={!table.getCanNextPage()} onClick={() => table.lastPage()}><ChevronsRightIcon class="size-4 rtl:rotate-180" /></Button>
            </div>
          </div>
        </TabsContent>
        {reportViews.slice(1).map(item => (
          <TabsContent key={item.value} value={item.value}>
            <div class="aspect-video w-full rounded-lg border border-dashed" aria-label={item.label} />
          </TabsContent>
        ))}
      </Tabs>
      <AlertDialog open={confirming} onOpenChange={next => { if (!next) deleting(null) }}>
        <AlertDialogContent onCloseAutoFocus={restoreFocus} size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete section?</AlertDialogTitle>
            <AlertDialogDescription>Remove “{deleting()?.header}” from this outline.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={remove}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Drawer direction={mobile() ? 'bottom' : 'right'} open={open} onOpenChange={(next: boolean) => { if (!next) editing(null) }}>
        <DrawerPortal>
          <DrawerContent onCloseAutoFocus={restoreFocus}>
            <DrawerHeader>
              <DrawerTitle>{editing()?.header || 'Add Section'}</DrawerTitle>
              <DrawerDescription>{editing()?.id ? 'Showing total visitors for the last 6 months' : 'Add a section to this report outline.'}</DrawerDescription>
            </DrawerHeader>
            {editing()?.id && !mobile() && (
              <div class="grid gap-4">
                <ChartContainer config={chart} class="border-0 p-0">
                  <ChartPlot class="text-primary" type="area" label="Monthly visitors" curve="natural"
                    data={monthlyVisits} stacked tooltip />
                </ChartContainer>
                <Separator />
                <div class="flex items-center gap-2 font-medium">Trending up by 5.2% this month <TrendingUpIcon class="size-4" /></div>
              </div>
            )}
            <ReportForm report={editing()} save={save} />
          </DrawerContent>
        </DrawerPortal>
      </Drawer>
    </section>
  )
}
