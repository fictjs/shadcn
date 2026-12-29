import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

export default function TextareaWithLabelExample() {
  return (
    <div class="grid w-full max-w-sm gap-2">
      <Label for="textarea-with-label">Message</Label>
      <Textarea id="textarea-with-label" placeholder="Type your message here." rows={4} />
    </div>
  )
}
