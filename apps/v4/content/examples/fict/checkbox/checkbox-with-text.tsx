import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

export default function CheckboxWithTextExample() {
  return (
    <div class="flex items-start gap-3">
      <Checkbox id="accept-policy" aria-describedby="policy-help" />
      <div class="grid gap-2">
        <Label for="accept-policy">Accept terms and conditions</Label>
        <p id="policy-help" class="text-sm text-muted-foreground">You agree to our terms of service and privacy policy.</p>
      </div>
    </div>
  )
}
