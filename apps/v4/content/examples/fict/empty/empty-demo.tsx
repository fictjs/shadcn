import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { ArrowUpRightIcon, FolderCodeIcon } from '@/lib/example-icons'

export default function EmptyDemoExample() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderCodeIcon />
        </EmptyMedia>
        <EmptyTitle>No Projects Yet</EmptyTitle>
        <EmptyDescription>
          You haven't created any projects yet. Get started by creating your first project.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent class="flex-row flex-wrap justify-center">
        <Button>Create Project</Button>
        <Button variant="outline">Import Project</Button>
      </EmptyContent>
      <Button variant="link" size="sm" asChild class="text-muted-foreground">
        <a href="#learn">
          Learn More <ArrowUpRightIcon data-icon="inline-end" />
        </a>
      </Button>
    </Empty>
  )
}
