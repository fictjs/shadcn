import { GitBranch } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Button } from '@/components/ui/button'

function BranchIcon() {
  return <Icon icon={GitBranch} size={16} />
}

export default function ButtonWithIconExample() {
  return <Button variant="outline" size="sm" class="gap-2"><BranchIcon />New Branch</Button>
}
