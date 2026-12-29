import { $state } from 'fict'
import { DateInput, parseDateInput } from '@/components/ui/date-input'
import { Label } from '@/components/ui/label'

export default function DatePickerNaturalLanguageExample() {
  let value = $state('In 2 days')
  const date = () => parseDateInput(value)
  const format = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' })
  return (
    <div class="grid gap-2">
      <Label for="schedule-date">Schedule Date</Label>
      <DateInput id="schedule-date" value={value} onValueChange={next => { value = next }} placeholder="Tomorrow or next week" />
      <output class="text-sm text-muted-foreground">
        {date() ? 'Your post will be published on ' + format.format(date()) : 'Enter a date or a phrase such as tomorrow.'}
      </output>
    </div>
  )
}
