import { Calendar, RangeCalendar, type CalendarCellRenderProps } from '@/components/ui/calendar'
import { DatePicker } from '@/components/ui/date-picker'
import { I18nProvider } from '@/components/ui/direction'

function dayLabel({ defaultChildren, isWeekend }: CalendarCellRenderProps) {
  return <span data-day-type={isWeekend ? 'weekend' : 'weekday'}>{defaultChildren}</span>
}

export default function CalendarLocale() {
  return (
    <div>
      <I18nProvider locale="es-ES">
        <RangeCalendar id="spanish" defaultMonth="2024-02-01" />
      </I18nProvider>
      <I18nProvider locale="fa-IR-u-ca-persian">
        <DatePicker aria-label="Local date" defaultValue={new Date(2024, 2, 20)} />
        <DatePicker aria-label="English date" calendarProps={{ locale: 'en-US', dir: 'ltr' }} defaultValue={new Date(2024, 2, 20)} />
        <Calendar id="persian" defaultMonth="2024-03-20" renderCell={dayLabel} />
        <Calendar id="english" locale="en-US" dir="ltr" defaultMonth="2024-03-20" renderCell={dayLabel} />
      </I18nProvider>
      <section dir="rtl">
        <Calendar id="document" defaultMonth="2024-02-01" />
      </section>
    </div>
  )
}
