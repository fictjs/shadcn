import { $state } from 'fict'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'

export default function ContextMenuCheckboxesExample() {
  let bookmarks = $state(true)
  let fullUrls = $state(false)
  let developerTools = $state(true)

  return (
    <ContextMenu>
      <ContextMenuTrigger class="flex aspect-video w-full max-w-xs items-center justify-center rounded-xl border border-dashed text-sm">
        <span class="hidden pointer-fine:inline-block">Right click here</span>
        <span class="hidden pointer-coarse:inline-block">Long press here</span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuGroup>
          <ContextMenuCheckboxItem checked={bookmarks} onCheckedChange={value => { bookmarks = value === true }}>
            Show Bookmarks Bar
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={fullUrls} onCheckedChange={value => { fullUrls = value === true }}>
            Show Full URLs
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={developerTools} onCheckedChange={value => { developerTools = value === true }}>
            Show Developer Tools
          </ContextMenuCheckboxItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}
