import { Badge } from '@/components/ui/badge'
import { ArrowUpRightIcon } from '@/lib/example-icons'

export default function BadgeLinkExample() {
  return (
    <Badge asChild>
      <a href="#link">Open Link<ArrowUpRightIcon data-icon="inline-end" /></a>
    </Badge>
  )
}
