import { Button } from '@/components/ui/button'
import { ArrowUpRightIcon } from '@/lib/example-icons'

export default function ButtonSizeExample() {
  return (
    <div class="flex flex-col items-start gap-8 sm:flex-row">
      <div class="flex items-start gap-2">
        <Button variant="outline" size="xs">Extra Small</Button>
        <Button variant="outline" size="icon-xs" aria-label="Extra small submit"><ArrowUpRightIcon size={16} /></Button>
      </div>
      <div class="flex items-start gap-2">
        <Button variant="outline" size="sm">Small</Button>
        <Button variant="outline" size="icon-sm" aria-label="Small submit"><ArrowUpRightIcon size={16} /></Button>
      </div>
      <div class="flex items-start gap-2">
        <Button variant="outline">Default</Button>
        <Button variant="outline" size="icon" aria-label="Default submit"><ArrowUpRightIcon size={16} /></Button>
      </div>
      <div class="flex items-start gap-2">
        <Button variant="outline" size="lg">Large</Button>
        <Button variant="outline" size="icon-lg" aria-label="Large submit"><ArrowUpRightIcon size={16} /></Button>
      </div>
    </div>
  )
}
