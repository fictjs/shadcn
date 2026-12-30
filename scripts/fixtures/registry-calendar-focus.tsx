import { createSignal } from 'fict/advanced'
import { Calendar } from '@/components/ui/calendar'

export default function CalendarFocus() {
  const cursor = createSignal(new Date(2024, 0, 31))
  const changes = createSignal(0)
  const months = createSignal(0)
  const rejected = createSignal(0)
  const day = createSignal(0)
  return (
    <div>
      <button onClick={() => cursor(new Date(2024, 4, 12))}>May preset</button>
      <button onClick={() => cursor(new Date(2024, 4, 16))}>Later in May</button>
      <Calendar id="tracked" focusedValue={cursor()} autoFocus onFocusChange={next => {
        changes(changes() + 1)
        cursor(next)
      }} onMonthChange={() => months(months() + 1)} onChange={date => day(date?.getDate() ?? 0)} />
      <output id="trace">{changes()} / {months()} / {day()}</output>
      <Calendar id="locked" focusedValue="2024-02-29" onFocusChange={() => rejected(rejected() + 1)} />
      <output id="rejected">{rejected()}</output>
      <Calendar id="pair" numberOfMonths={2} defaultFocusedValue="2024-04-30" />
    </div>
  )
}
