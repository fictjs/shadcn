import { Button } from '@/components/ui/button'
import { GitBranchIcon } from '@/lib/example-icons'

export default function ButtonWithIconExample() {
  return <Button variant="outline" size="sm" class="gap-2"><GitBranchIcon size={16} />New Branch</Button>
}
