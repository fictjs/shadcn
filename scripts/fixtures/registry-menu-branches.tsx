import { createSignal } from 'fict/advanced'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuSub,
  DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import {
  ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuSub,
  ContextMenuSubTrigger, ContextMenuSubContent, ContextMenuItem,
} from '@/components/ui/context-menu'
import {
  Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarSub,
  MenubarSubTrigger, MenubarSubContent, MenubarItem,
} from '@/components/ui/menubar'

export default function MenuBranches() {
  const open = createSignal(false)
  const changes = createSignal(0)
  const outcomes = createSignal('')
  const outside = () => { outcomes(outcomes() + 'outside') }
  const selected = () => { outcomes(outcomes() + 'selected') }
  return (
    <div class="mx-auto flex w-48 flex-col gap-8 pt-32">
      <output id="outcomes">{outcomes()}</output>
      <output id="changes">{changes()}</output>
      <DropdownMenu open={open()} onOpenChange={next => { changes(changes() + 1); open(next) }}>
        <DropdownMenuTrigger>DropdownMenu</DropdownMenuTrigger>
        <DropdownMenuContent onInteractOutside={outside}>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Branch</DropdownMenuSubTrigger>
            <DropdownMenuSubContent onPointerDownOutside={outside}>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>Nested</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <input aria-label="Search" />
                  <DropdownMenuItem onSelect={event => event.preventDefault()}>Cancel</DropdownMenuItem>
                  <DropdownMenuItem closeOnSelect={false}>Stay</DropdownMenuItem>
                  <DropdownMenuItem onSelect={selected}>Choose</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
      <ContextMenu>
        <ContextMenuTrigger>ContextMenu</ContextMenuTrigger>
        <ContextMenuContent onInteractOutside={outside}>
          <ContextMenuSub>
            <ContextMenuSubTrigger>Branch</ContextMenuSubTrigger>
            <ContextMenuSubContent onPointerDownOutside={outside}>
              <ContextMenuSub>
                <ContextMenuSubTrigger>Nested</ContextMenuSubTrigger>
                <ContextMenuSubContent>
                  <input aria-label="Search" />
                  <ContextMenuItem onSelect={event => event.preventDefault()}>Cancel</ContextMenuItem>
                  <ContextMenuItem closeOnSelect={false}>Stay</ContextMenuItem>
                  <ContextMenuItem onSelect={selected}>Choose</ContextMenuItem>
                </ContextMenuSubContent>
              </ContextMenuSub>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
      <Menubar><MenubarMenu>
        <MenubarTrigger>Menubar</MenubarTrigger>
        <MenubarContent onInteractOutside={outside}>
          <MenubarSub>
            <MenubarSubTrigger>Branch</MenubarSubTrigger>
            <MenubarSubContent onPointerDownOutside={outside}>
              <MenubarSub>
                <MenubarSubTrigger>Nested</MenubarSubTrigger>
                <MenubarSubContent>
                  <input aria-label="Search" />
                  <MenubarItem onSelect={event => event.preventDefault()}>Cancel</MenubarItem>
                  <MenubarItem closeOnSelect={false}>Stay</MenubarItem>
                  <MenubarItem onSelect={selected}>Choose</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu></Menubar>
    </div>
  )
}
