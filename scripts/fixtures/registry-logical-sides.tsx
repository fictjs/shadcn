import { $state } from 'fict'

import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/ui/combobox'
import { DirectionProvider } from '@/components/ui/direction'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function LogicalSides() {
  let direction = $state<'rtl' | 'ltr'>('ltr')
  return (
    <div class="mx-auto flex w-48 flex-col gap-8 pt-32">
      <DirectionProvider dir="ltr">
        <Popover>
          <PopoverTrigger>Details</PopoverTrigger>
          <PopoverContent side="inline-start" avoidCollisions={false}>About the event</PopoverContent>
        </Popover>
        <DirectionProvider locale="ar">
          <DropdownMenu>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent side="inline-start" avoidCollisions={false}>
              <DropdownMenuItem>Bookmark</DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
                <DropdownMenuSubContent side="inline-end" avoidCollisions={false}>
                  <DropdownMenuItem>Archive</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
          <button onClick={() => { direction = direction === 'ltr' ? 'rtl' : 'ltr' }}>Change direction</button>
          <DropdownMenu dir={direction}>
            <DropdownMenuTrigger>Override</DropdownMenuTrigger>
            <DropdownMenuContent side="inline-start" avoidCollisions={false}>
              <DropdownMenuItem>Export</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Select>
            <SelectTrigger aria-label="Format"><SelectValue placeholder="Format" /></SelectTrigger>
            <SelectContent side="inline-end" avoidCollisions={false}>
              <SelectItem value="xml">XML</SelectItem>
            </SelectContent>
          </Select>
          <Combobox items={['Cairo', 'Dubai']}>
            <ComboboxInput aria-label="City" />
            <ComboboxContent side="inline-start" avoidCollisions={false}>
              <ComboboxList>
                <ComboboxItem value="Cairo">Cairo</ComboboxItem>
                <ComboboxItem value="Dubai">Dubai</ComboboxItem>
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </DirectionProvider>
      </DirectionProvider>
    </div>
  )
}
