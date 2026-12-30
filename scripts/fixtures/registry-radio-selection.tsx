import { createSignal } from 'fict/advanced'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

export default function RadioSelection() {
  const selected = createSignal('now')
  return (
    <form>
      <RadioGroup name="time" aria-label="Delivery" isInvalid={selected() === 'now'} value={selected()} onChange={value => selected(value)}>
        <RadioGroupItem value="now" aria-label="Now" />
        <RadioGroupItem value="soon" aria-label="Soon" isDisabled />
        <RadioGroupItem value="later" aria-label="Later" />
      </RadioGroup>
      <RadioGroup isDisabled defaultValue="locked">
        <RadioGroupItem value="locked" aria-label="Locked" />
      </RadioGroup>
      <output>{selected()}</output>
    </form>
  )
}
