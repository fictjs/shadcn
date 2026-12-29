import { DateRangePicker } from '@/components/ui/date-picker'
import { Label } from '@/components/ui/label'

export default function DatePickerWithRangeExample() {
  const today = new Date()
  const later = new Date(today)
  later.setDate(today.getDate() + 7)
  return (
    <div class="grid gap-2">
      <Label for="trip">Trip dates</Label>
      <DateRangePicker id="trip" name="departure" endName="return"
        defaultValue={{ from: today, to: later }} calendarProps={{ numberOfMonths: 2 }} />
    </div>
  )
}
