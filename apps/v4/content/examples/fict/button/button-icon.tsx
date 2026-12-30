import { CircleArrowUp } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Button } from '@/components/ui/button'

function CircleArrowIcon() {
  return <Icon icon={CircleArrowUp} size={16} />
}

export default function ButtonIconExample() {
  return <Button variant="outline" size="icon" aria-label="Submit"><CircleArrowIcon /></Button>
}
