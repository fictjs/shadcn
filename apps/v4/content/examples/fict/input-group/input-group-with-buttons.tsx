import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { $state } from 'fict'

export default function InputGroupWithButtonsExample() {
  let visible = $state(false)
  return (
    <InputGroup class="max-w-sm">
      <InputGroupInput type={visible ? 'text' : 'password'} aria-label="Password" placeholder="Your password" autoComplete="current-password" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton aria-pressed={visible} onClick={() => { visible = !visible }}>{visible ? 'Hide' : 'Show'}</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
