import { createSignal } from 'fict/advanced'
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/table'
import type { Selection } from '@/lib/primitives/aria-selection'

const rows = [{ id: 0, title: 'Draft' }, { id: 1, title: 'Review' }, { id: 2, title: 'Approved' }, { id: 3, title: 'Shipped' }]

export default function TableSelection() {
  const selection = createSignal<Selection>(new Set([0]))
  const reversed = createSignal(false)
  const items = () => reversed() ? rows.slice().reverse() : rows
  const count = createSignal(0)
  return (
    <div>
      <button onClick={() => reversed(!reversed())}>Reverse</button>
      <button onClick={() => selection(new Set([3]))}>Restore</button>
      <Table
        aria-label="Tasks"
        selectionMode="multiple"
        selectedKeys={selection}
        disabledKeys={[1]}
        onSelectionChange={next => selection(next)}
      >
        <TableHeader><TableHead isRowHeader>Stage</TableHead><TableHead>Action</TableHead></TableHeader>
        <TableBody>
          {items().map(item => (
            <TableRow key={item.id} value={item}>
              <TableCell>{item.title}</TableCell>
              <TableCell><button onClick={() => count(count() + 1)}>Details</button></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <output>{count()}</output>
      <Table aria-label="Plans" selectionMode="single" defaultSelectedKeys={['a']} disallowEmptySelection>
        <TableHeader><TableHead isRowHeader>Plan</TableHead></TableHeader>
        <TableBody>
          <TableRow id="a"><TableCell>Basic</TableCell></TableRow>
          <TableRow id="b" onClick={event => event.preventDefault()}><TableCell>Standard</TableCell></TableRow>
          <TableRow id="c"><TableCell>Business</TableCell></TableRow>
        </TableBody>
      </Table>
    </div>
  )
}
