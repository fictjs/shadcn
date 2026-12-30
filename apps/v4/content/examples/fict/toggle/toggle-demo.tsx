import { Toggle } from '@/components/ui/toggle'
import { BookmarkIcon } from '@/lib/example-icons'

export default function ToggleDemoExample() {
  return <Toggle variant="outline" class="group/toggle gap-2" size="sm" aria-label="Toggle bookmark"><BookmarkIcon class="group-aria-pressed/toggle:fill-foreground" />Bookmark</Toggle>
}
