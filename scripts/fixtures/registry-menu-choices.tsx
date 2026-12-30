import { createSignal } from 'fict/advanced'
import type { Selection } from '@/lib/primitives/aria-selection'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuSub, DropdownMenuGroup,
  DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuGroup, ContextMenuItem } from '@/components/ui/context-menu'

export default function MenuChoices() {
  const density = createSignal<Selection<string>>(new Set(['compact']))
  const flags = createSignal<Selection<string>>(new Set(['updates']))
  const label = (keys: Selection<string>) => keys === 'all' ? keys : [...keys].join(', ')
  return (
    <div class="space-y-4 p-10">
      <DropdownMenu selectionMode="single" selectedKeys={density} disallowEmptySelection onSelectionChange={next => density(next)}>
        <DropdownMenuTrigger>Settings</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuItem id="compact">Compact</DropdownMenuItem>
            <DropdownMenuItem id="roomy">Roomy</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuGroup selectionMode="multiple" selectedKeys={flags} disabledKeys={['sms']} onSelectionChange={next => flags(next)}>
            <DropdownMenuItem id="updates">Updates</DropdownMenuItem>
            <DropdownMenuItem id="sms">SMS</DropdownMenuItem>
            <DropdownMenuItem id="offers">Offers</DropdownMenuItem>
            <DropdownMenuItem id="veto" onSelect={event => event.preventDefault()}>Veto</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Toolbar</DropdownMenuSubTrigger>
            <DropdownMenuSubContent selectionMode="multiple" defaultSelectedKeys={['search']}>
              <DropdownMenuItem id="search">Search</DropdownMenuItem>
              <DropdownMenuItem id="history">History</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
      <ContextMenu>
        <ContextMenuTrigger>Right click</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuGroup selectionMode="multiple" defaultSelectedKeys={['share']}>
            <ContextMenuItem id="share">Share changes</ContextMenuItem>
            <ContextMenuItem id="hide" isDisabled>Hide changes</ContextMenuItem>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
      <output>{label(density())} / {label(flags())}</output>
    </div>
  )
}
