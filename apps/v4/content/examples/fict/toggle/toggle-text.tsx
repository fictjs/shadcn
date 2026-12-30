import { Toggle } from '@/components/ui/toggle'
import { ItalicIcon } from '@/lib/example-icons'

export default function ToggleTextExample() {
  return <Toggle class="gap-2" aria-label="Toggle italic"><ItalicIcon />Italic</Toggle>
}
