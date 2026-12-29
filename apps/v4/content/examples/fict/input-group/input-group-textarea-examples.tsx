import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupTextarea } from '@/components/ui/input-group'
import { $state } from 'fict'

export default function InputGroupTextareaExamplesExample() {
  let note = $state('')
  return (
    <div class="grid w-full max-w-sm gap-4">
      <InputGroup>
        <InputGroupAddon align="block-start"><InputGroupText>Release notes</InputGroupText></InputGroupAddon>
        <InputGroupTextarea aria-label="Release notes" placeholder="What changed?" maxLength={200}
          value={note} onInput={event => { note = event.currentTarget.value }} />
        <InputGroupAddon align="block-end">
          <InputGroupText aria-live="polite">{200 - note.length} remaining</InputGroupText>
          <InputGroupButton class="ms-auto" onClick={() => { note = '' }}>Clear</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea aria-label="Code" placeholder="Paste a snippet" class="font-mono" />
        <InputGroupAddon align="block-end"><InputGroupText>Plain text</InputGroupText></InputGroupAddon>
      </InputGroup>
    </div>
  )
}
