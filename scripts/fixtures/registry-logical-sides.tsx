import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/ui/combobox'
import { DirectionProvider } from '@/components/ui/direction'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function LogicalSides() {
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
