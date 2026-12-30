import { ArrowUpIcon } from '@/lib/component-icons'
import { Button } from '@/components/ui/button'

export default function ButtonDemoExample() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Button variant="outline">Button</Button>
      <Button variant="outline" size="icon" aria-label="Submit">
        <ArrowUpIcon size={16} />
      </Button>
    </div>
  )
}
