import { createSignal } from 'fict/advanced'
import { DatePicker, DateRangePicker } from '@/components/ui/date-picker'

export default function DatePickerFixture() {
  const day = createSignal<Date | undefined>(undefined)
  return (
    <form>
      <DatePicker id="day" name="day" placeholder="Due date" required calendarProps={{ defaultMonth: '2024-02-01' }}
        value={day} onValueChange={next => day(next)} />
      <DateRangePicker name="start" endName="end" calendarProps={{ defaultMonth: '2024-02-01', min: 1 }} />
      <DatePicker name="disabled" disabled />
      <button type="reset">Reset</button>
    </form>
  )
}
