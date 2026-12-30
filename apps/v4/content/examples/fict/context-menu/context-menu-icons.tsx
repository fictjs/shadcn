import {
  ClipboardPaste as ClipboardPasteIcon,
  Copy as CopyIcon,
  Scissors as ScissorsIcon,
  Trash as TrashIcon,
} from 'lucide'
import { Icon } from '@/components/ui/icon'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'

export default function ContextMenuIconsExample() {
  return (
    <ContextMenu>
      <ContextMenuTrigger class="flex aspect-video w-full max-w-xs items-center justify-center rounded-xl border border-dashed text-sm">
        <span class="hidden pointer-fine:inline-block">Right click here</span>
        <span class="hidden pointer-coarse:inline-block">Long press here</span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuGroup>
          <ContextMenuItem>
            <Icon icon={CopyIcon} />
            Copy
          </ContextMenuItem>
          <ContextMenuItem>
            <Icon icon={ScissorsIcon} />
            Cut
          </ContextMenuItem>
          <ContextMenuItem>
            <Icon icon={ClipboardPasteIcon} />
            Paste
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuItem variant="destructive">
            <Icon icon={TrashIcon} />
            Delete
          </ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}
