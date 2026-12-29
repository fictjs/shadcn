import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { $state } from 'fict'

export default function InputWithButtonExample() {
  let submitted = $state(false)
  return (
    <form class="grid w-full max-w-sm gap-2" onSubmit={event => {
      event.preventDefault()
      submitted = true
    }}>
      <Label for="input-with-button">Email</Label>
      <div class="flex gap-2">
        <Input id="input-with-button" type="email" placeholder="name@example.com" autoComplete="email" required onInput={() => { submitted = false }} />
        <Button type="submit">Subscribe</Button>
      </div>
      <span role="status" class="text-sm">{submitted ? 'Form validated' : ''}</span>
    </form>
  )
}
