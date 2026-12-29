import { TimePicker } from '@/components/ui/time-picker'
import { createSignal } from 'fict/advanced'

export default function TimePickerFixture() {
  const time = createSignal('08:15:00')
  return (
    <form>
      <TimePicker name="start" aria-label="Start" value={time} precision="second" onValueChange={next => time(next)} />
      <TimePicker name="end" aria-label="End" defaultValue="10:30" min="09:00" max="17:00" required />
      <TimePicker aria-label="Locked" value="15:00" />
      <output>{time()}</output>
      <button type="reset">Reset</button>
    </form>
  )
}
