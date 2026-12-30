import { ArrowUpIcon } from '@/lib/component-icons'
import { Button } from '@/components/ui/button'

export default function ButtonRoundedExample() {
  return <Button variant="outline" size="icon" class="rounded-full" aria-label="Submit"><ArrowUpIcon size={16} /></Button>
}
