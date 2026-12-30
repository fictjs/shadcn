import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { ButtonGroup, ButtonGroupText } from '@/components/ui/button-group'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Link2Icon, MinusIcon, PlusIcon } from '@/lib/example-icons'

export default function InputGroupButtonGroupExample() {
  let count = $state(1)
  return (
    <div class="grid w-full max-w-sm gap-6">
      <ButtonGroup aria-label="Domain">
        <ButtonGroupText asChild>
          <Label for="url">https://</Label>
        </ButtonGroupText>
        <InputGroup>
          <InputGroupInput id="url" aria-label="Domain name" />
          <InputGroupAddon align="inline-end">
            <Link2Icon />
          </InputGroupAddon>
        </InputGroup>
        <ButtonGroupText>.com</ButtonGroupText>
      </ButtonGroup>
      <ButtonGroup aria-label="Quantity" class="max-w-xs">
        <Button
          variant="outline"
          aria-label="Decrease"
          disabled={count <= 1}
          onClick={() => {
            count--
          }}
        >
          <MinusIcon />
        </Button>
        <InputGroup class="w-28">
          <InputGroupInput
            aria-label="Quantity"
            min={1}
            max={20}
            step={1}
            type="number"
            value={count}
            onChange={event => {
              count = Math.min(20, Math.max(1, Math.round(event.currentTarget.valueAsNumber || 1)))
            }}
          />
          <InputGroupAddon align="inline-end">units</InputGroupAddon>
        </InputGroup>
        <Button
          variant="outline"
          aria-label="Increase"
          disabled={count >= 20}
          onClick={() => {
            count++
          }}
        >
          <PlusIcon />
        </Button>
      </ButtonGroup>
    </div>
  )
}
