import { $state } from 'fict'
import { DateInput } from '@/components/ui/date-input'
import { Label } from '@/components/ui/label'

export default function DatePickerInputExample() {
  let value = $state('June 01, 2025')
  return (
    <div class="grid gap-2">
      <Label for="subscription-date">Subscription Date</Label>
      <DateInput id="subscription-date" value={value} onValueChange={next => { value = next }} placeholder="June 01, 2025" />
    </div>
  )
}
