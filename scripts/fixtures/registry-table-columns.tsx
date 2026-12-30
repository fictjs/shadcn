import { createSignal } from 'fict/advanced'
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell, type TableSortDescriptor } from '@/components/ui/table'

const empty = () => <span role="status">No matching projects</span>

export default function ProjectColumns() {
  const visible = createSignal(true)
  const projects = ['Alpha', 'Beta']
  const sort = createSignal<TableSortDescriptor | undefined>(undefined)
  const displayed = () => sort()?.direction === 'descending' ? projects.slice().reverse() : projects
  return (
    <div>
      <button type="button" onClick={() => visible(!visible())}>Filter</button>
      <Table aria-label="Projects" sortDescriptor={sort} onSortChange={next => sort(next)}>
        <TableHeader>
          <TableHead>ID</TableHead>
          <TableHead id="name" isRowHeader allowsSorting>Name</TableHead>
          <TableHead colSpan={2}>Owners</TableHead>
        </TableHeader>
        <TableBody renderEmptyState={empty}>
          {displayed().filter(() => visible()).map((name, i) => (
            <TableRow key={name}>
              <TableCell>{i}</TableCell>
              <TableCell class="project">{name}</TableCell>
              <TableCell colSpan={2}>Unassigned</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Table aria-label="Archive">
        <TableHeader><TableRow><TableHead>Label</TableHead></TableRow></TableHeader>
        <TableBody renderEmptyState={empty} />
      </Table>
    </div>
  )
}
