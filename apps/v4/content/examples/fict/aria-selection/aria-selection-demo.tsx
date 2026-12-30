import { Button } from '@/components/ui/button'
import { createKeySelection } from '@/lib/primitives/aria-selection'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

export default function WorkingDays() {
  const selected = createKeySelection<string>({
    selectionMode: 'multiple',
    keys: days,
    defaultSelectedKeys: ['Mon'],
    disabledKeys: ['Wed'],
  })
  return (
    <div class="grid w-full max-w-sm gap-3">
      <div class="flex items-center justify-between gap-2">
        <h3 id="working-days" class="text-sm font-medium">Working days</h3>
        <Button size="xs" variant="ghost" onClick={() => selected.selectAll()}>Select all</Button>
      </div>
      <div role="group" aria-labelledby="working-days" class="flex flex-wrap gap-1">
        {days.map(day => (
          <Button
            key={day}
            size="sm"
            variant={selected.has(day) ? 'default' : 'outline'}
            aria-pressed={selected.has(day)}
            disabled={selected.isDisabled(day)}
            onClick={event => selected.toggle(day, event.shiftKey)}
          >{day}</Button>
        ))}
      </div>
      <p class="text-sm text-muted-foreground">Hold Shift to select a range. Wednesday is unavailable.</p>
      <output class="text-sm">{days.filter(day => selected.has(day)).join(', ') || 'No days selected'}</output>
    </div>
  )
}
