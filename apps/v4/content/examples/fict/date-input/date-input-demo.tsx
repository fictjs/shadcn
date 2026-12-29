import { DateInput } from '@/components/ui/date-input'
import { Label } from '@/components/ui/label'

export default function DateInputDemo() {
  return (
    <div class="grid gap-2">
      <Label for="start">Start date</Label>
      <DateInput id="start" name="start" defaultValue="Next Friday" placeholder="Tomorrow or next week" />
    </div>
  )
}
