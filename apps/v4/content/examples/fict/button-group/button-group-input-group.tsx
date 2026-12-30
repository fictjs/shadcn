import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { AudioLinesIcon, PlusIcon } from '@/lib/example-icons'

export default function ButtonGroupInputGroupExample() {
  let voiceEnabled = $state(false)
  return (
    <ButtonGroup>
      <Button variant="outline" size="icon" aria-label="Add">
        <PlusIcon />
      </Button>
      <InputGroup>
        <InputGroupInput aria-label="Message draft" placeholder="Send a message..." />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            aria-pressed={voiceEnabled}
            onClick={() => {
              voiceEnabled = !voiceEnabled
            }}
            aria-label="Voice input"
          >
            <AudioLinesIcon class={voiceEnabled ? 'text-primary' : 'text-muted-foreground'} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </ButtonGroup>
  )
}
