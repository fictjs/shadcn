import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { MailIcon } from '@/lib/example-icons'

export default function EmptyIconExample() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <MailIcon />
        </EmptyMedia>
        <EmptyTitle>Your inbox is empty</EmptyTitle>
        <EmptyDescription>New conversations will appear here.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
