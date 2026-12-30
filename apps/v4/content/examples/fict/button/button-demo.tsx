import { ArrowUp } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Button } from '@/components/ui/button'

function ArrowUpIcon() {
  return <Icon icon={ArrowUp} size={16} />
}

export default function ButtonDemoExample() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Button variant="outline">Button</Button>
      <Button variant="outline" size="icon" aria-label="Submit">
        <ArrowUpIcon />
      </Button>
    </div>
  )
}
