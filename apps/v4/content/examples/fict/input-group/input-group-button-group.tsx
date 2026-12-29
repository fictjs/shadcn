import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { $state } from 'fict'
import { ButtonGroup } from '@/components/ui/button-group'
import { Button } from '@/components/ui/button'

export default function InputGroupButtonGroupExample() {
  let count = $state(1)
  return (
    <ButtonGroup aria-label="Quantity" class="max-w-xs">
      <Button variant="outline" aria-label="Decrease" disabled={count <= 1} onClick={() => { count-- }}>−</Button>
      <InputGroup class="w-28">
        <InputGroupInput aria-label="Quantity" min={1} max={20} step={1} type="number" value={count}
          onChange={event => { count = Math.min(20, Math.max(1, Math.round(event.currentTarget.valueAsNumber || 1))) }} />
        <InputGroupAddon align="inline-end">units</InputGroupAddon>
      </InputGroup>
      <Button variant="outline" aria-label="Increase" disabled={count >= 20} onClick={() => { count++ }}>+</Button>
    </ButtonGroup>
  )
}
