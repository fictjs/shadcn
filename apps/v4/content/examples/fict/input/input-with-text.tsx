import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function InputWithTextExample() {
  return (
    <div class="grid w-full max-w-sm gap-2">
      <Label for="input-with-text">Email</Label>
      <Input id="input-with-text" type="email" placeholder="name@example.com" autoComplete="email" aria-describedby="input-with-text-help" />
      <p class="text-sm text-muted-foreground" id="input-with-text-help">We will only use this address for project updates.</p>
    </div>
  )
}
