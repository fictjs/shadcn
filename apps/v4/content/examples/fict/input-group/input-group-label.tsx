import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'

export default function InputGroupLabelExample() {
  return (
    <InputGroup class="max-w-sm">
      <InputGroupAddon><Label for="contact-email" class="border-e pe-3">Email</Label></InputGroupAddon>
      <InputGroupInput type="email" id="contact-email" placeholder="me@example.org" />
    </InputGroup>
  )
}
