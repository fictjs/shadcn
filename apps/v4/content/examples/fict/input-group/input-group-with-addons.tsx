import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'

export default function InputGroupWithAddonsExample() {
  return (
    <div class="grid w-full max-w-sm gap-3">
      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <InputGroupInput aria-label="Subdomain" placeholder="project" />
        <InputGroupAddon align="inline-end">.example.com</InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupAddon>$</InputGroupAddon>
        <InputGroupInput aria-label="Amount" type="number" min="0" step="0.01" placeholder="0.00" />
        <InputGroupAddon align="inline-end">USD</InputGroupAddon>
      </InputGroup>
    </div>
  )
}
