import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from '@/components/ui/context-menu'

export default function MenuPlacement() {
  return (
    <div style={{ width: '360px', margin: '180px auto' }}>
      <DropdownMenu className="positioned" placement="bottom start" offset={10} crossOffset={-8}>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent avoidCollisions={false}><DropdownMenuItem>Run</DropdownMenuItem></DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu placement="bottom end" offset={24} crossOffset={8}>
        <DropdownMenuTrigger>Override</DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" sideOffset={5} alignOffset={4} avoidCollisions={false}>
          <DropdownMenuItem>Reset</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ContextMenu placement="start top" offset={12} crossOffset={6} dir="rtl">
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <ContextMenuContent avoidCollisions={false}><ContextMenuItem>Inspect</ContextMenuItem></ContextMenuContent>
      </ContextMenu>
    </div>
  )
}
