import { createSignal } from 'fict/advanced'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'
import {
  ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuCheckboxItem, ContextMenuRadioGroup, ContextMenuRadioItem,
} from '@/components/ui/context-menu'
import {
  Menubar, MenubarTrigger, MenubarContent, MenubarCheckboxItem, MenubarRadioGroup, MenubarRadioItem,
  MenubarMenu,
} from '@/components/ui/menubar'

export default function MenuChecks() {
  const locked = createSignal(false)
  const plan = createSignal('free')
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
          <DropdownMenuCheckboxItem defaultChecked="indeterminate" closeOnClick={false}>Grid</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={locked} defaultChecked closeOnSelect={false} onCheckedChange={log}>Locked</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem defaultChecked onSelect={event => event.preventDefault()} onCheckedChange={log}>Keep</DropdownMenuCheckboxItem>
          <DropdownMenuRadioGroup value={plan} onValueChange={value => plan(value)}>
            <DropdownMenuRadioItem value="free" closeOnClick>Free</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="pro" closeOnClick={false}>Pro</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuCheckboxItem>Auto close</DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ContextMenu>
        <ContextMenuTrigger>ContextMenu</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuCheckboxItem defaultChecked closeOnSelect={false} onCheckedChange={log}>Ruler</ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem defaultChecked="indeterminate" closeOnClick={false}>Grid</ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={locked} defaultChecked closeOnSelect={false} onCheckedChange={log}>Locked</ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem defaultChecked onSelect={event => event.preventDefault()} onCheckedChange={log}>Keep</ContextMenuCheckboxItem>
          <ContextMenuRadioGroup value={plan} onValueChange={value => plan(value)}>
            <ContextMenuRadioItem value="free" closeOnClick>Free</ContextMenuRadioItem>
            <ContextMenuRadioItem value="pro" closeOnClick={false}>Pro</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
          <ContextMenuCheckboxItem>Auto close</ContextMenuCheckboxItem>
        </ContextMenuContent>
      </ContextMenu>
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>Menubar</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem defaultChecked closeOnSelect={false} onCheckedChange={log}>Ruler</MenubarCheckboxItem>
            <MenubarCheckboxItem defaultChecked="indeterminate" closeOnClick={false}>Grid</MenubarCheckboxItem>
            <MenubarCheckboxItem checked={locked} defaultChecked closeOnSelect={false} onCheckedChange={log}>Locked</MenubarCheckboxItem>
            <MenubarCheckboxItem defaultChecked onSelect={event => event.preventDefault()} onCheckedChange={log}>Keep</MenubarCheckboxItem>
            <MenubarRadioGroup value={plan} onValueChange={value => plan(value)}>
              <MenubarRadioItem value="free" closeOnClick>Free</MenubarRadioItem>
              <MenubarRadioItem value="pro" closeOnClick={false}>Pro</MenubarRadioItem>
            </MenubarRadioGroup>
            <MenubarCheckboxItem>Auto close</MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  )
}
