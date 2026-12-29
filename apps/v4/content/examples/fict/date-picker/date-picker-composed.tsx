import { DatePicker, DateRangePicker } from '@/components/ui/date-picker'

export default function DatePickerComposed() {
  return (
    <div class="grid gap-4">
      <DatePicker name="birthday" placeholder="Date of birth" calendarProps={{ captionLayout: 'dropdown', fromYear: 1900, toYear: new Date().getFullYear() }} />
      <DateRangePicker name="arrival" endName="departure" placeholder="Choose your stay" calendarProps={{ min: 1 }} />
    </div>
  )
}
