import { DateInput } from '@/components/ui/date-input'
import { createSignal } from 'fict/advanced'

export default function DateInputFixture() {
  const value = createSignal<Date | undefined>(undefined)
  return (
    <div>
      <DateInput aria-label="Due date" referenceDate={new Date(2024, 1, 27)} onDateChange={day => value(day)} />
      <output>{value()?.toLocaleDateString('en-US') ?? 'Invalid date'}</output>
    </div>
  )
}
