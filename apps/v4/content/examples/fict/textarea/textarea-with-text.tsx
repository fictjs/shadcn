import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

export default function TextareaWithTextExample() {
  return (
    <div class="grid w-full max-w-sm gap-2">
      <Label for="textarea-with-text">Message</Label>
      <Textarea id="textarea-with-text" placeholder="Type your message here." rows={4} aria-describedby="textarea-with-text-help" />
      <p class="text-sm text-muted-foreground" id="textarea-with-text-help">Your message will be delivered to the support team.</p>
    </div>
  )
}
