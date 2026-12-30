import { createSignal } from 'fict/advanced'
import { Calendar, RangeCalendar } from '@/components/ui/calendar'

function booked(day: Date) { return day.getDate() === 12 }

export default function Bookings() {
  const changes = createSignal(0)
  return (
    <div>
      <Calendar id="booked" defaultSelected="2024-02-11" disabled={new Date(2024, 1, 13)}
        isDateUnavailable={booked} onChange={() => changes(changes() + 1)} />
      <RangeCalendar id="stay" defaultMonth="2024-02-01" numberOfMonths={1} isDateUnavailable={booked} />
      <RangeCalendar id="split" defaultMonth="2024-02-01" numberOfMonths={1}
        isDateUnavailable={booked} allowsNonContiguousRanges />
      <output>{changes()}</output>
    </div>
  )
}
