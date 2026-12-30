import { ArrowUp } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Button } from '@/components/ui/button'

function ArrowUpIcon() {
  return <Icon icon={ArrowUp} size={16} />
}

export default function ButtonRoundedExample() {
  return <Button variant="outline" size="icon" class="rounded-full" aria-label="Submit"><ArrowUpIcon /></Button>
}
