import { $state } from 'fict'
import { Card, CardContent } from '@/components/ui/card'
import { Calendar } from '@/components/ui/calendar'

export default function CalendarBookedDatesExample() {
  const year = new Date().getFullYear()
  let date = $state<Date | null>(new Date(year, 1, 3))
  const bookedDates = Array.from({ length: 15 }, (_, index) => new Date(year, 1, 12 + index))

  function booked(day: Date) {
    return bookedDates.some(date => date.getTime() === day.getTime())
  }

  return (
    <Card class="mx-auto w-fit p-0">
      <CardContent class="p-0">
        <Calendar value={date} onChange={next => { date = next }} isDateUnavailable={booked} />
      </CardContent>
    </Card>
  )
}
