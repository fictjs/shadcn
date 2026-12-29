import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { $state } from 'fict'

export default function TextareaWithButtonExample() {
  let submitted = $state(false)
  return (
    <form class="grid w-full max-w-sm gap-2" onSubmit={event => {
      event.preventDefault()
      submitted = true
    }}>
      <Label for="textarea-with-button">Message</Label>
      <div class="grid gap-2">
        <Textarea id="textarea-with-button" placeholder="Type your message here." rows={4} required onInput={() => { submitted = false }} />
        <Button type="submit">Send message</Button>
      </div>
      <span role="status" class="text-sm">{submitted ? 'Form validated' : ''}</span>
    </form>
  )
}
