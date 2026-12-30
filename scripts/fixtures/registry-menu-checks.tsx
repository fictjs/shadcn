import { createSignal } from 'fict/advanced'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu'
import {
  ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuCheckboxItem,
} from '@/components/ui/context-menu'
import {
  Menubar, MenubarTrigger, MenubarContent, MenubarCheckboxItem,
  MenubarMenu,
} from '@/components/ui/menubar'

export default function MenuChecks() {
  const locked = createSignal(false)
  const changes = createSignal('')
  const log = (next: boolean | 'indeterminate') => { changes(changes() + String(next)) }
  return (
    <div class="mx-auto flex w-64 flex-col gap-8 pt-24">
      <output id="changes">{changes()}</output>
      <button onClick={() => locked(!locked())}>Toggle locked</button>
      <DropdownMenu>
        <DropdownMenuTrigger>DropdownMenu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem defaultChecked closeOnSelect={false} onCheckedChange={log}>Ruler</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem defaultChecked="indeterminate" closeOnSelect={false}>Grid</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={locked} defaultChecked closeOnSelect={false} onCheckedChange={log}>Locked</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem defaultChecked onSelect={event => event.preventDefault()} onCheckedChange={log}>Keep</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem>Auto close</DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ContextMenu>
        <ContextMenuTrigger>ContextMenu</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuCheckboxItem defaultChecked closeOnSelect={false} onCheckedChange={log}>Ruler</ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem defaultChecked="indeterminate" closeOnSelect={false}>Grid</ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={locked} defaultChecked closeOnSelect={false} onCheckedChange={log}>Locked</ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem defaultChecked onSelect={event => event.preventDefault()} onCheckedChange={log}>Keep</ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem>Auto close</ContextMenuCheckboxItem>
        </ContextMenuContent>
      </ContextMenu>
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>Menubar</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem defaultChecked closeOnSelect={false} onCheckedChange={log}>Ruler</MenubarCheckboxItem>
            <MenubarCheckboxItem defaultChecked="indeterminate" closeOnSelect={false}>Grid</MenubarCheckboxItem>
            <MenubarCheckboxItem checked={locked} defaultChecked closeOnSelect={false} onCheckedChange={log}>Locked</MenubarCheckboxItem>
            <MenubarCheckboxItem defaultChecked onSelect={event => event.preventDefault()} onCheckedChange={log}>Keep</MenubarCheckboxItem>
            <MenubarCheckboxItem>Auto close</MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  )
}
