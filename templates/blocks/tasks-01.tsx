import {
  columnFacetingFeature, columnFilteringFeature, columnVisibilityFeature, createColumnHelper,
  createFacetedRowModel, createFacetedUniqueValues, createFilteredRowModel, createPaginatedRowModel,
  createSortedRowModel, filterFn_includesString, rowPaginationFeature, rowSelectionFeature,
  rowSortingFeature, sortFn_text, tableFeatures,
} from '@tanstack/table-core'
import { createEffect, untrack } from 'fict'
import { createSignal } from 'fict/advanced'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogPortal, DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuSub,
  DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { FlexRender, useTable } from '@/lib/hooks/use-table'
import { taskRows, type TaskRow } from './tasks-01-data'
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpDown,
  ArrowUpIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  Circle,
  CircleOffIcon,
  HelpCircleIcon,
  MoreHorizontalIcon,
  PlusCircleIcon,
  Settings2Icon,
  StarIcon,
  TimerIcon,
  XIcon,
} from '@/lib/example-icons'

const statuses = {
  backlog: () => <HelpCircleIcon class="size-4 text-muted-foreground" />,
  todo: () => <Circle class="size-4 text-muted-foreground" />,
  'in progress': () => <TimerIcon class="size-4 text-muted-foreground" />,
  done: () => <CheckCircleIcon class="size-4 text-muted-foreground" />,
  canceled: () => <CircleOffIcon class="size-4 text-muted-foreground" />,
}
const priorities = {
  low: () => <ArrowDownIcon class="size-4 text-muted-foreground" />,
  medium: () => <ArrowRightIcon class="size-4 text-muted-foreground" />,
  high: () => <ArrowUpIcon class="size-4 text-muted-foreground" />,
}
const labels = ['bug', 'feature', 'documentation']
const display = (value: string) => value.replace(/\b\w/g, letter => letter.toUpperCase())
type Task = TaskRow & { favorite?: boolean }

const features = tableFeatures({
  columnFacetingFeature, columnFilteringFeature, columnVisibilityFeature, rowPaginationFeature,
  rowSelectionFeature, rowSortingFeature, facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(), filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(), sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString }, sortFns: { text: sortFn_text },
})
const column = createColumnHelper<typeof features, Task>()
const columns = column.columns([
  column.accessor('id', { header: 'Task', enableSorting: false, enableHiding: false }),
  column.accessor('title', {
    header: 'Title', filterFn: 'includesString', sortFn: 'text', enableHiding: false,
    cell: context => (
      <div class="flex items-center gap-2">
        {context.row.original.favorite && <StarIcon title="Favorite" class="size-4 fill-current" />}
        <Badge variant="outline">{display(context.row.original.label)}</Badge>
        <span class="max-w-96 truncate font-medium" title={context.getValue()}>{context.getValue()}</span>
      </div>
    ),
  }),
  column.accessor('status', {
    header: 'Status', sortFn: 'text', filterFn: (row, id, values: string[]) => values.includes(row.getValue(id)),
    cell: context => (
      <span class="flex items-center gap-2">
        {statuses[context.getValue() as keyof typeof statuses]()}
        {display(context.getValue())}
      </span>
    ),
  }),
  column.accessor('priority', {
    header: 'Priority', sortFn: 'text', filterFn: (row, id, values: string[]) => values.includes(row.getValue(id)),
    cell: context => (
      <span class="flex items-center gap-2">
        {priorities[context.getValue() as keyof typeof priorities]()}
        {display(context.getValue())}
      </span>
    ),
  }),
])

function useTasks() {
  const data = createSignal<Task[]>(taskRows)
  const table = useTable(() => ({
    features, columns, data: data(), getRowId: row => row.id, autoResetPageIndex: false,
    initialState: { pagination: { pageIndex: 0, pageSize: 25 } },
  }))
  createEffect(() => {
    const last = Math.max(0, table.getPageCount() - 1)
    if (table.state.pagination.pageIndex > last) table.setPageIndex(last)
  })
  let nextId = 1
  function update(task: Task) {
    data(data().map(row => row.id === task.id ? task : row))
  }
  function duplicate(task: Task) {
    const copy = { ...task, id: 'COPY-' + nextId++, title: task.title + ' (copy)' }
    data(data().flatMap(row => row.id === task.id ? [row, copy] : [row]))
  }
  function remove(task: Task) {
    table.getRow(task.id).toggleSelected(false)
    data(data().filter(row => row.id !== task.id))
  }
  return { table, update, duplicate, remove }
}

type Tasks = ReturnType<typeof useTasks>
function Facet(props: { model: Tasks; field: 'status' | 'priority' }) {
  const { table } = props.model
  const facet = table.getColumn(props.field)!
  const choices = Object.keys(props.field === 'status' ? statuses : priorities)
  const selected = () => (facet.getFilterValue() as string[] | undefined) ?? []
  function change(next: string[]) {
    facet.setFilterValue(next.length ? next : undefined)
    table.firstPage()
  }
  function toggle(value: string) {
    change(selected().includes(value) ? selected().filter(item => item !== value) : [...selected(), value])
  }
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" class="border-dashed">
          <PlusCircleIcon size={16} />
          {display(props.field)}
          {selected().length > 0 && (
            <Badge variant="secondary">
              {selected().length > 2 ? selected().length + ' selected' : selected().map(display).join(', ')}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" class="w-56 p-0">
        <Command>
          <CommandInput placeholder={display(props.field)} aria-label={'Find ' + props.field} />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              {choices.map(value => (
                <CommandItem key={value} value={value} textValue={display(value)} data-checked={selected().includes(value)}
                  aria-checked={selected().includes(value)} onSelect={() => toggle(value)}>
                  {props.field === 'status' ? statuses[value as keyof typeof statuses]() : priorities[value as keyof typeof priorities]()}
                  {display(value)}
                  <span class="ms-auto font-mono text-xs">{facet.getFacetedUniqueValues().get(value) ?? 0}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
        {selected().length > 0 && <Button variant="ghost" class="w-full" onClick={() => change([])}>Clear filters</Button>}
      </PopoverContent>
    </Popover>
  )
}

function TaskToolbar(props: { model: Tasks }) {
  const { table } = props.model
  const title = table.getColumn('title')!
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Input aria-label="Filter tasks" type="search" placeholder="Filter tasks..." class="h-8 sm:max-w-64"
        value={String(title.getFilterValue() ?? '')}
        onInput={event => { title.setFilterValue(event.currentTarget.value); table.firstPage() }} />
      <Facet model={props.model} field="status" />
      <Facet model={props.model} field="priority" />
      {table.state.columnFilters.length > 0 && (
        <Button size="sm" variant="ghost" onClick={() => { table.resetColumnFilters(); table.firstPage() }}>
          Reset <XIcon size={16} />
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="outline" class="ms-auto"><Settings2Icon size={16} /> View</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {table.getAllLeafColumns().filter(col => col.getCanHide()).map(col => (
            <DropdownMenuCheckboxItem key={col.id} checked={col.getIsVisible()}
              onCheckedChange={checked => col.toggleVisibility(checked === true)}>{String(col.columnDef.header)}</DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function TaskPagination(props: { model: Tasks }) {
  const { table } = props.model
  return (
    <div class="flex flex-wrap items-center gap-4 text-sm">
      <output class="me-auto text-muted-foreground">
        {table.getFilteredSelectedRowModel().rows.length} of {table.getFilteredRowModel().rows.length} row(s) selected.
      </output>
      <Label class="flex items-center gap-2">
        Rows per page
        <NativeSelect size="sm" value={table.state.pagination.pageSize}
          onChange={event => table.setPageSize(Number(event.currentTarget.value))}>
          {[10, 20, 25, 30, 40, 50].map(n => <NativeSelectOption key={n} value={n}>{n}</NativeSelectOption>)}
        </NativeSelect>
      </Label>
      <span>Page {table.state.pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}</span>
      <div class="flex gap-2">
        <Button size="icon-sm" variant="outline" aria-label="First page" disabled={!table.getCanPreviousPage()}
          onClick={() => table.firstPage()}><ChevronsLeftIcon class="size-4 rtl:rotate-180" /></Button>
        <Button size="icon-sm" variant="outline" aria-label="Previous page" disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}><ChevronLeftIcon class="size-4 rtl:rotate-180" /></Button>
        <Button size="icon-sm" variant="outline" aria-label="Next page" disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}><ChevronRightIcon class="size-4 rtl:rotate-180" /></Button>
        <Button size="icon-sm" variant="outline" aria-label="Last page" disabled={!table.getCanNextPage()}
          onClick={() => table.lastPage()}><ChevronsRightIcon class="size-4 rtl:rotate-180" /></Button>
      </div>
    </div>
  )
}

type TaskColumn = ReturnType<Tasks['table']['getVisibleLeafColumns']>[number]
function TaskHeader(props: { column: TaskColumn }) {
  const title = () => String(props.column.columnDef.header)
  const sort = () => props.column.getIsSorted()
  if (!untrack(() => props.column.getCanSort())) return <TableHead>{title()}</TableHead>
  return (
    <TableHead aria-sort={sort() === 'asc' ? 'ascending' : sort() === 'desc' ? 'descending' : 'none'}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" class="-ms-3">
            {title()}
            {sort() === 'asc' ? <ArrowUpIcon size={16} /> : sort() ? <ArrowDownIcon size={16} /> : <ArrowUpDown size={16} />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onSelect={() => props.column.toggleSorting(false)}><ArrowUpIcon size={16} /> Asc</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => props.column.toggleSorting(true)}><ArrowDownIcon size={16} /> Desc</DropdownMenuItem>
          {sort() && <DropdownMenuItem onSelect={() => props.column.clearSorting()}>Clear sorting</DropdownMenuItem>}
          {props.column.getCanHide() && <DropdownMenuItem onSelect={() => props.column.toggleVisibility(false)}>Hide</DropdownMenuItem>}
        </DropdownMenuContent>
      </DropdownMenu>
    </TableHead>
  )
}

function TaskActions(props: {
  task: Task
  model: Tasks
  show: (task: Task, remove: boolean) => void
}) {
  const id = untrack(() => props.task.id)
  let dialog = false
  function show(remove: boolean) {
    dialog = true
    props.show(props.task, remove)
  }
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" data-task-action={id} aria-label={'Actions for ' + id}>
          <MoreHorizontalIcon size={16} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onCloseAutoFocus={(event: Event) => { if (dialog) event.preventDefault(); dialog = false }}>
        <DropdownMenuItem onSelect={() => show(false)}>Edit</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => props.model.duplicate(props.task)}>Make a copy</DropdownMenuItem>
        <DropdownMenuCheckboxItem checked={!!props.task.favorite}
          onCheckedChange={value => props.model.update({ ...props.task, favorite: value === true })}>Favorite</DropdownMenuCheckboxItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Labels</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={props.task.label}
              onValueChange={label => props.model.update({ ...props.task, label })}>
              {labels.map(label => <DropdownMenuRadioItem key={label} value={label}>{display(label)}</DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => show(true)}>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function Tasks01Block() {
  const model = useTasks()
  const table = untrack(() => model.table)
  const rows = () => table.getRowModel().rows
  const editing = createSignal<Task | null>(null)
  const deleting = createSignal(false)
  const open = () => !!editing()
  let root: HTMLElement | null = null
  let origin: { id: string; index: number } | undefined
  function show(task: Task, remove: boolean) {
    origin = { id: task.id, index: rows().findIndex(row => row.id === task.id) }
    deleting(remove)
    editing(task)
  }
  function restoreFocus(event: Event) {
    if (!origin || !root?.isConnected || open()) return
    const { id, index } = origin
    origin = undefined
    // An edit can reorder the list or remove a row from the current filter.
    const actions = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-task-action]'))
    const target = actions.find(button => button.dataset.taskAction === id)
      ?? actions[Math.min(index, actions.length - 1)]
      ?? root.querySelector<HTMLInputElement>('input[type="search"]')
    if (target) {
      event.preventDefault()
      target.focus()
    }
  }
  function save(event: SubmitEvent) {
    event.preventDefault()
    const task = editing()
    if (!task) return
    if (deleting()) model.remove(task)
    else {
      const form = new FormData(event.currentTarget as HTMLFormElement)
      const title = String(form.get('title') ?? '').trim()
      if (!title) return
      model.update({ ...task, title, status: String(form.get('status')), priority: String(form.get('priority')) })
    }
    editing(null)
  }
  return (
    <main ref={node => { root = node }} class="mx-auto grid w-full max-w-7xl min-w-0 grid-cols-1 gap-5 p-4 sm:p-8">
      <header>
        <h1 class="text-2xl font-semibold tracking-tight">Welcome back!</h1>
        <p class="text-sm text-muted-foreground">Here's a list of your tasks for this month.</p>
      </header>
      <TaskToolbar model={model} />
      <div class="min-w-0 overflow-hidden rounded-md border">
        <Table aria-label="Tasks">
          <TableHeader>
            <TableRow>
              <TableHead class="w-10">
                <Checkbox aria-label="Select page" disabled={!rows().length}
                  checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() ? 'indeterminate' : false)}
                  onCheckedChange={value => table.toggleAllPageRowsSelected(value === true)} />
              </TableHead>
              {table.getVisibleLeafColumns().map(col => <TaskHeader key={col.id} column={col} />)}
              <TableHead class="w-12"><span class="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows().map(row => (
              <TableRow key={row.id} data-state={row.getIsSelected() ? 'selected' : undefined}>
                <TableCell>
                  <Checkbox aria-label={'Select ' + row.id} checked={row.getIsSelected()}
                    onCheckedChange={value => row.toggleSelected(value === true)} />
                </TableCell>
                {row.getVisibleCells().map(cell => <TableCell key={cell.id}><FlexRender cell={cell} /></TableCell>)}
                <TableCell>
                  <TaskActions task={row.original} model={model} show={show} />
                </TableCell>
              </TableRow>
            ))}
            {!rows().length && (
              <TableRow><TableCell class="h-24 text-center" colSpan={table.getVisibleLeafColumns().length + 2}>No results.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <TaskPagination model={model} />
      <Dialog open={open} onOpenChange={value => { if (!value) editing(null) }}>
        <DialogPortal>
          <DialogContent onCloseAutoFocus={restoreFocus}>
            <DialogHeader>
              <DialogTitle>{deleting() ? 'Delete task' : 'Edit task'}</DialogTitle>
              <DialogDescription>{deleting() ? 'Remove ' + editing()?.id + ' from this list?' : 'Change the title, status or priority.'}</DialogDescription>
            </DialogHeader>
            <form class="grid gap-4" onSubmit={save}>
              {!deleting() && <>
                <Label class="grid gap-2">Title <Input name="title" defaultValue={editing()?.title} required pattern={'.*\\S.*'} /></Label>
                <Label class="grid gap-2">Status
                  <NativeSelect name="status" value={editing()?.status}>
                    {Object.keys(statuses).map(value => <NativeSelectOption key={value} value={value}>{display(value)}</NativeSelectOption>)}
                  </NativeSelect>
                </Label>
                <Label class="grid gap-2">Priority
                  <NativeSelect name="priority" value={editing()?.priority}>
                    {Object.keys(priorities).map(value => <NativeSelectOption key={value} value={value}>{display(value)}</NativeSelectOption>)}
                  </NativeSelect>
                </Label>
              </>}
              <DialogFooter>
                <DialogClose asChild><Button variant="outline" type="button">Cancel</Button></DialogClose>
                <Button type="submit" variant={deleting() ? 'destructive' : 'default'}>{deleting() ? 'Delete' : 'Save changes'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </main>
  )
}
