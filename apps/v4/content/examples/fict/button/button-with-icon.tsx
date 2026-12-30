import { Button } from '@/components/ui/button'
import { GitBranchIcon, GitForkIcon } from '@/lib/example-icons'

export default function ButtonWithIconExample() {
  return (
    <div class="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" class="gap-2">
        <GitBranchIcon data-icon="inline-start" size={16} />
        New Branch
      </Button>
      <Button variant="outline" size="sm">
        Fork
        <GitForkIcon data-icon="inline-end" size={16} />
      </Button>
    </div>
  )
}
