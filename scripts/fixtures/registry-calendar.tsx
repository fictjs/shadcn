import { createSignal } from 'fict/advanced'
import { Calendar, CalendarDayButton, type CalendarDateRange, type CalendarDayProps } from '@/components/ui/calendar'
import { RangeCalendar } from '@/components/ui/range-calendar'

function CustomDay(props: CalendarDayProps) {
  return <CalendarDayButton {...props} data-custom="true" />
}

export default function CalendarFixture() {
  const range = createSignal<CalendarDateRange | undefined>(undefined)
  const value = createSignal<Date[]>([])
  return (
    <div>
      <RangeCalendar id="booking" startMonth="2024-01-01" endMonth="2024-03-01" defaultMonth="2024-01-01" selected={range}
        disabled={[new Date(2024, 0, 31)]} onSelect={next => range(next)} showWeekNumber components={{ DayButton: CustomDay }} />
      <output id="period">{range()?.from?.getDate()} – {range()?.to?.getDate()}</output>
      <Calendar id="multi" mode="multiple" defaultMonth="2024-02-01" selected={value}
        max={2} onSelect={next => value(next ?? [])} captionLayout="dropdown" fromYear={2023} toYear={2025} />
      <output id="picked">{value().length}</output>
      <Calendar id="rtl" dir="rtl" locale="fa-IR-u-ca-persian" defaultMonth="2024-03-20" showOutsideDays={false} />
      <Calendar id="free" defaultMonth="2024-02-01" defaultSelected="2024-02-12" fixedWeeks />
    </div>
  )
}
