import { DatePicker } from '@/components/ui/date-picker'
import { Label } from '@/components/ui/label'
import { TimePicker } from '@/components/ui/time-picker'

export default function DatePickerTimeExample() {
  return (
    <div class="grid grid-cols-2 gap-4">
      <div class="grid gap-2">
        <Label for="appointment-date">Date</Label>
        <DatePicker id="appointment-date" placeholder="Select date" />
      </div>
      <div class="grid gap-2">
        <Label for="appointment-time">Time</Label>
        <TimePicker id="appointment-time" precision="second" defaultValue="10:30:00" />
      </div>
    </div>
  )
}
