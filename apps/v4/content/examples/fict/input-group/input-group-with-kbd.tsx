import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'

export default function InputGroupWithKbdExample() {
  return (
    <InputGroup class="max-w-xs">
      <InputGroupInput aria-label="Search files" placeholder="Search files" aria-keyshortcuts="Escape"
        onKeyDown={event => { if (event.key === 'Escape') event.currentTarget.value = '' }} />
      <InputGroupAddon align="inline-end"><Kbd>Esc</Kbd> Clear</InputGroupAddon>
    </InputGroup>
  )
}
