import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupTextarea, InputGroupText } from '@/components/ui/input-group'
import { NewComponents01Block } from '@/components/blocks/new-components-01'

export default function InputGroupsFixture() {
  return (
    <div>
      <InputGroup>
        <InputGroupInput aria-label="Amount" />
        <InputGroupAddon align="inline-end"><InputGroupText>USD</InputGroupText></InputGroupAddon>
        <InputGroupAddon onClick={event => event.preventDefault()}>Amount due</InputGroupAddon>
      </InputGroup>
      <InputGroup id="prompt">
        <InputGroupTextarea aria-label="Prompt" />
        <InputGroupAddon align="block-start">Title</InputGroupAddon>
        <InputGroupAddon align="block-end"><InputGroupButton>Attach</InputGroupButton></InputGroupAddon>
      </InputGroup>
      <NewComponents01Block />
    </div>
  )
}
