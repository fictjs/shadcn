import { createContext, createMemo, Fragment, useContext, type FictNode, type FictVNode, type JSX } from 'fict'
import { isReactive } from 'fict/advanced'
import { cn } from '@/lib/cn'

type DivProps = JSX.IntrinsicElements['div']
type TableProps = JSX.IntrinsicElements['table']
type SectionProps = JSX.IntrinsicElements['thead']
type BodyProps = JSX.IntrinsicElements['tbody'] & { renderEmptyState?: () => FictNode }
type RowProps = JSX.IntrinsicElements['tr']
type HeadProps = JSX.IntrinsicElements['th'] & { isRowHeader?: boolean }
type CellProps = JSX.IntrinsicElements['td']
type CaptionProps = JSX.IntrinsicElements['caption']

function parts(node: unknown, output: FictNode[] = []): FictNode[] {
  if (isReactive(node)) return parts(node(), output)
  if (Array.isArray(node)) {
    for (const child of node) parts(child, output)
  } else if (node && typeof node === 'object' && 'type' in node && node.type === Fragment && 'props' in node) {
    parts((node.props as { children?: unknown })?.children, output)
  } else if (node != null && typeof node !== 'boolean' && !(typeof node === 'string' && !node.trim())) {
    output.push(node as FictNode)
  }
  return output
}

function element(node: FictNode): node is FictVNode {
  return !!node && typeof node === 'object' && 'type' in node && 'props' in node
}

function columnHead(node: FictNode) {
  return element(node) && (node.type === TableHead || node.type === 'th')
}

function read(value: unknown) {
  return isReactive(value) ? value() : value
}

function span(node: FictVNode) {
  const size = Number(read(node.props?.colSpan))
  return Number.isInteger(size) && size > 0 ? size : 1
}

// Inspect the declared columns only. Do not call arbitrary child components
// or inspect the contents of data rows to decide how a header is laid out.
function columns(children: FictNode) {
  const header = parts(children).find(node => element(node) && (node.type === TableHeader || node.type === 'thead'))
  const rowHeaders = new Set<number>()
  let count = 0
  if (element(header)) {
    for (const child of parts(header.props?.children)) {
      if (!element(child)) continue
      const row = child.type === TableRow || child.type === 'tr'
      const cells = row ? parts(child.props?.children) : [child]
      let index = row ? 0 : count
      for (const cell of cells) {
        if (!element(cell) || !columnHead(cell)) continue
        if (read(cell.props?.isRowHeader)) rowHeaders.add(index)
        index += span(cell)
      }
      count = Math.max(count, index)
    }
  }
  return { count: Math.max(1, count), rowHeaders }
}

function rowContent(children: FictNode, headers: Set<number> | undefined) {
  if (!headers?.size) return children
  let index = 0
  return parts(children).map(child => {
    if (!element(child)) return child
    const position = index
    index += span(child)
    if (!headers.has(position) || child.type !== TableCell) return child
    return { ...child, type: RowHeaderCell }
  })
}

function createTableScope(props: TableProps) {
  const layout = createMemo(() => columns(props.children))
  return { layout: () => layout() }
}

const TableContext = createContext<ReturnType<typeof createTableScope> | null>(null)

export function Table(props: TableProps) {
  const scope = createTableScope(props)
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <TableContext.Provider value={scope}>
      <div data-slot='table-container' class={cn('relative w-full overflow-x-auto', 'cn-table-container')}>
        <table data-slot='table' class={cn('w-full caption-bottom text-sm', 'cn-table', className)} {...rest} />
      </div>
    </TableContext.Provider>
  )
}

export function TableHeader(props: SectionProps) {
  const { class: classProp, className = classProp, children, ...rest } = props
  const direct = parts(children).some(columnHead)
  return (
    <thead data-slot='table-header' class={cn('[&_tr]:border-b', 'cn-table-header', className)} {...rest}>
      {direct ? <TableRow>{children}</TableRow> : children}
    </thead>
  )
}

export function TableBody(props: BodyProps) {
  const scope = useContext(TableContext)
  const { class: classProp, className = classProp, children, renderEmptyState, ...rest } = props
  const empty = !!renderEmptyState && !parts(children).length
  return (
    <tbody data-slot='table-body' data-empty={empty ? '' : undefined} class={cn('[&_tr:last-child]:border-0', 'cn-table-body', className)} {...rest}>
      {empty ? <tr><td colSpan={scope?.layout().count ?? 1} class="h-24 text-center">{renderEmptyState?.()}</td></tr> : children}
    </tbody>
  )
}

export function TableFooter(props: SectionProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <tfoot data-slot='table-footer' class={cn('border-t bg-muted/50 font-medium [&>tr]:last:border-b-0', 'cn-table-footer', className)} {...rest} />
}

export function TableRow(props: RowProps) {
  const scope = useContext(TableContext)
  const { class: classProp, className = classProp, children, ...rest } = props
  return (
    <tr data-slot='table-row' class={cn('border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted', 'cn-table-row', className)} {...rest}>
      {rowContent(children, scope?.layout().rowHeaders)}
    </tr>
  )
}

export function TableHead(props: HeadProps) {
  const { class: classProp, className = classProp, isRowHeader, ...rest } = props
  return <th data-slot='table-head' data-row-header={isRowHeader || undefined} scope='col' class={cn('h-10 px-2 text-start align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0', 'cn-table-head', className)} {...rest} />
}

function RowHeaderCell(props: Record<string, unknown>) {
  const { class: classProp, className = classProp, ...rest } = props as CellProps
  return <th scope='row' data-slot='table-cell' class={cn('p-2 text-start align-middle font-normal', 'cn-table-cell', className)} {...rest} />
}

export function TableCell(props: CellProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <td data-slot='table-cell' class={cn('p-2 align-middle [&:has([role=checkbox])]:pr-0', 'cn-table-cell', className)} {...rest} />
}

export function TableCaption(props: CaptionProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <caption data-slot='table-caption' class={cn('mt-4 text-sm text-muted-foreground', 'cn-table-caption', className)} {...rest} />
}

export function TableContainer(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='table-container' class={cn('w-full rounded-md border', 'cn-table-container', className)} {...rest} />
}
