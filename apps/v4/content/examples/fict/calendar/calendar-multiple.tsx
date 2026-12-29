import { $state } from 'fict'
import { Calendar } from '@/components/ui/calendar'

export default function CalendarMultipleExample() {
  let dates = $state<Date[]>([])
  return (
    <div class="grid justify-items-center gap-3">
      <Calendar mode="multiple" selected={dates} onSelect={next => { dates = next ?? [] }}
        max={4} buttonVariant="outline" weekdayFormat="narrow" />
      <output class="text-sm text-muted-foreground">{dates.length} of 4 days selected</output>
    </div>
  )
}
