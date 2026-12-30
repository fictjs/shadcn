import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Empty, EmptyContent, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { ArrowUpRightIcon, FolderIcon } from '@/lib/example-icons'

export default function EmptyCardExample() {
  return (
    <Card class="w-full max-w-md">
      <CardContent>
        <Empty class="border-0 px-0">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderIcon />
            </EmptyMedia>
            <EmptyTitle>No projects yet</EmptyTitle>
            <EmptyDescription>
              You haven't created any projects yet. Get started by creating your first project.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <div class="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <a href="#create">Create project</a>
              </Button>
              <Button variant="outline">Import project</Button>
            </div>
            <Button variant="link" asChild class="text-muted-foreground">
              <a href="#learn">
                Learn more <ArrowUpRightIcon />
              </a>
            </Button>
          </EmptyContent>
        </Empty>
      </CardContent>
    </Card>
  )
}
