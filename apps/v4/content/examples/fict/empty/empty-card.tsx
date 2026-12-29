import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function EmptyCardExample() {
  return (
    <Card class="w-full max-w-sm">
      <CardHeader><CardTitle>Team inbox</CardTitle></CardHeader>
      <CardContent>
        <Empty class="border-0 px-0">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="m4 6 8 6 8-6" />
              </svg>
            </EmptyMedia>
            <EmptyTitle>Your inbox is empty</EmptyTitle>
            <EmptyDescription>New conversations will appear here.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </CardContent>
    </Card>
  )
}
