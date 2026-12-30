import { createSignal } from 'fict/advanced'
import { Calendar, RangeCalendar, type CalendarDateRange } from '@/components/ui/calendar'

export default function CalendarSelection() {
  const one = createSignal<Date | null>(new Date(2024, 1, 14))
  const many = createSignal<Date[]>([])
  const range = createSignal<CalendarDateRange | null>(null)
  const original = createSignal(0)
  const unexpected = createSignal(0)
  return (
    <div>
      <Calendar id="single" value={one()} onChange={date => one(date)} />
      <output id="one">{one()?.getDate() ?? 'clear'}</output>
      <Calendar id="many" selectionMode="multiple" defaultMonth="2024-02-01"
        max={2} value={many()} onChange={dates => many(dates)} />
      <output id="dates">{many().map(day => day.getDate()).join(',')}</output>
      <RangeCalendar id="span" defaultMonth="2024-02-01" value={range()} onChange={next => range(next)} />
      <output id="range">{range()?.from?.getDate()} - {range()?.to?.getDate()}</output>
      <Calendar id="controlled" defaultMonth="2024-02-01" value={null}
        onChange={() => unexpected(unexpected() + 1)} onValueChange={() => original(original() + 1)} />
      <output id="events">{original()} / {unexpected()}</output>
    </div>
  )
}
