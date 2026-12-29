import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function InputWithLabelExample() {
  return (
    <div class="grid w-full max-w-sm gap-2">
      <Label for="input-with-label">Email</Label>
      <Input id="input-with-label" type="email" placeholder="name@example.com" autoComplete="email" />
    </div>
  )
}
