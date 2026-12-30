import { Button } from '@/components/ui/button'
import { CircleFadingArrowUpIcon } from '@/lib/example-icons'

export default function ButtonIconExample() {
  return <Button variant="outline" size="icon" aria-label="Submit"><CircleFadingArrowUpIcon size={16} /></Button>
}
