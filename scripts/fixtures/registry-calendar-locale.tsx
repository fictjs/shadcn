import { Calendar, RangeCalendar } from '@/components/ui/calendar'
import { DatePicker } from '@/components/ui/date-picker'
import { I18nProvider } from '@/components/ui/direction'

export default function CalendarLocale() {
  return (
    <div>
      <I18nProvider locale="es-ES">
        <RangeCalendar id="spanish" defaultMonth="2024-02-01" />
      </I18nProvider>
      <I18nProvider locale="fa-IR-u-ca-persian">
        <DatePicker aria-label="Local date" defaultValue={new Date(2024, 2, 20)} />
        <DatePicker aria-label="English date" calendarProps={{ locale: 'en-US', dir: 'ltr' }} defaultValue={new Date(2024, 2, 20)} />
        <Calendar id="persian" defaultMonth="2024-03-20" />
        <Calendar id="english" locale="en-US" dir="ltr" defaultMonth="2024-03-20" />
      </I18nProvider>
      <section dir="rtl">
        <Calendar id="document" defaultMonth="2024-02-01" />
      </section>
    </div>
  )
}
