import { Calendar, RangeCalendar } from '@/components/ui/calendar'

export default function CalendarLayout() {
  return (
    <div>
      <Calendar id="natural" locale="en-GB" defaultMonth="2021-02-01" weeksInMonth={5} headerFormat={{ month: 'long' }} />
      <Calendar id="custom" locale="en-GB" defaultMonth="2021-02-01" weeksInMonth={6} fixedWeeks={false}
        formatters={{ formatCaption: day => 'Month ' + (day.getMonth() + 1) }} headerFormat={{ month: 'short' }} />
      <RangeCalendar id="two" defaultMonth="2024-02-01" locale="en-US" weeksInMonth={6}
        captionLayout="dropdown" headerFormat={{ month: 'long', year: '2-digit' }} fromYear={2024} toYear={2025} />
    </div>
  )
}
