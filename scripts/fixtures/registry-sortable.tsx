import { createSignal } from 'fict/advanced'
import { moveItem, useSortable } from '@/lib/hooks/use-sortable'

export default function SortableFixture() {
  const items = createSignal(['Write', 'Review', 'Ship'])
  const sortable = useSortable({
    ids: () => items(),
    onMove(from, to) { items(moveItem(items(), value => value, from, to)) },
  })
  return (
    <div>
      <ul data-sortable-list="">
        {items().map(item => {
          const handle = sortable.handle(item)
          return (
            <li key={item} data-sortable-id={item}>
              <button class="touch-none" aria-pressed={sortable.active() === item} {...handle}>{item}</button>
            </li>
          )
        })}
      </ul>
      <output>{sortable.status()}</output>
    </div>
  )
}
