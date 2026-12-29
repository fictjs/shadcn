import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/components/ui/input-group'

export default function InputGroupBasicExample() {
  return (
    <InputGroup class="max-w-xs">
      <InputGroupAddon><InputGroupText aria-hidden="true">@</InputGroupText></InputGroupAddon>
      <InputGroupInput aria-label="Username" placeholder="username" />
    </InputGroup>
  )
}
