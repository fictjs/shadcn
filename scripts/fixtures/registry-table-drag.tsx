import { createSignal } from 'fict/advanced'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { moveItem, useSortable } from '@/lib/hooks/use-sortable'

export default function DragRows() {
  const stages = createSignal(['Write', 'Review', 'Ship'])
  const sortable = useSortable({
    ids: () => stages(),
    onMove(from, to) { stages(moveItem(stages(), value => value, from, to)) },
  })
  return (
    <Table aria-label="Priorities" dragAndDropHooks={sortable} selectionMode="multiple" defaultSelectedKeys={['Review']}>
      <TableHeader><TableHead isRowHeader>Stage</TableHead><TableHead>Priority</TableHead></TableHeader>
      <TableBody>
        {stages().map(stage => {
          const handle = sortable.handle(stage)
          return (
            <TableRow key={stage} value={{ id: stage }}>
              <TableCell>{stage}</TableCell>
              <TableCell>
                <button type="button" class="touch-none" aria-pressed={sortable.active() === stage} {...handle}>
                  Move {stage}
                </button>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
