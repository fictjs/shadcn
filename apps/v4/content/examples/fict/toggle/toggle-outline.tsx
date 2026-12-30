import { Toggle } from '@/components/ui/toggle'
import { BoldIcon, ItalicIcon } from '@/lib/example-icons'

export default function ToggleOutlineExample() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" aria-label="Toggle italic">
        <ItalicIcon />
      </Toggle>
      <Toggle variant="outline" aria-label="Toggle bold">
        <BoldIcon />
      </Toggle>
    </div>
  )
}
