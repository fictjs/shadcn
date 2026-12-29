import { DatePicker } from '@/components/ui/date-picker'
import { Label } from '@/components/ui/label'

export default function DatePickerWithDropdowns() {
  return (
    <div class="grid max-w-xs gap-2">
      <Label for="anniversary">Anniversary</Label>
      <DatePicker id="anniversary" name="date" placeholder="Choose a date"
        calendarProps={{ captionLayout: 'dropdown', fromYear: 1900, toYear: new Date().getFullYear() }} />
    </div>
  )
}
