import { $state } from 'fict'
import { RangeCalendar, type CalendarCellRenderProps, type CalendarDateRange } from '@/components/ui/calendar'
import { Card, CardContent } from '@/components/ui/card'

function renderDay({ isOutsideMonth, isWeekend, defaultChildren }: CalendarCellRenderProps) {
  return (
    <>
      {defaultChildren}
      {!isOutsideMonth ? <small>{isWeekend ? '$120' : '$100'}</small> : null}
    </>
  )
}

export default function CalendarCustomDaysExample() {
  const year = new Date().getFullYear()
  let range = $state<CalendarDateRange>({ from: new Date(year, 11, 8), to: new Date(year, 11, 18) })

  return (
    <Card class="mx-auto w-fit p-0">
      <CardContent class="p-0">
        <RangeCalendar
          value={range}
          onChange={next => { range = next }}
          numberOfMonths={1}
          captionLayout="dropdown"
          class="[--cell-size:2.5rem] md:[--cell-size:3rem]"
          headerFormat={{ month: 'long' }}
          renderCell={renderDay}
        />
      </CardContent>
    </Card>
  )
}
