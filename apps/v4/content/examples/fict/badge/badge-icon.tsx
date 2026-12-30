import { Badge } from '@/components/ui/badge'
import { BadgeCheckIcon, BookmarkIcon } from '@/lib/example-icons'

export default function BadgeIconExample() {
  return (
    <div class="flex flex-wrap gap-2">
      <Badge variant="secondary"><BadgeCheckIcon data-icon="inline-start" />Verified</Badge>
      <Badge variant="outline">Bookmark<BookmarkIcon data-icon="inline-end" /></Badge>
    </div>
  )
}
