import { $state } from 'fict'
import { Label } from '@/components/ui/label'
import { TimePicker } from '@/components/ui/time-picker'

export default function TimePickerDemo() {
  let time = $state('10:30:00')
  return (
    <div class="grid max-w-xs gap-2">
      <Label for="meeting-time">Meeting time</Label>
      <TimePicker id="meeting-time" name="time" precision="second" value={time} onValueChange={next => { time = next }} />
      <output class="text-xs text-muted-foreground">{time || 'No time selected'}</output>
    </div>
  )
}
