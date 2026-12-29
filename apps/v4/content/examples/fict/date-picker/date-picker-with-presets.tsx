import { $state } from 'fict'
import { DatePicker } from '@/components/ui/date-picker'
import { Button } from '@/components/ui/button'

export default function DatePickerWithPresetsExample() {
  let day = $state<Date | undefined>(undefined)
  const presets = [{ label: 'Today', days: 0 }, { label: 'Tomorrow', days: 1 }, { label: 'Next week', days: 7 }]
  function choose(days: number) {
    const next = new Date()
    next.setDate(next.getDate() + days)
    day = next
  }
  return (
    <div class="grid gap-3">
      <DatePicker value={day} onValueChange={next => { day = next }} aria-label="Reminder date" />
      <div class="flex flex-wrap gap-2">
        {presets.map(preset => (
          <Button key={preset.days} variant="outline" size="sm" onClick={() => choose(preset.days)}>{preset.label}</Button>
        ))}
      </div>
    </div>
  )
}
