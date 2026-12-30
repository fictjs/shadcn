import { Command, CommandInput, CommandList, CommandItem } from '@/components/ui/command'
import { Combobox, ComboboxInput, ComboboxContent, ComboboxList, ComboboxItem, ComboboxEmpty } from '@/components/ui/combobox'
import { Select, SelectTrigger, SelectValue, SelectPopover, SelectInput, SelectList, SelectItem, SelectEmpty } from '@/components/ui/select'

const noActions = () => <span role="status">No actions</span>
const noFruit = () => <ComboboxEmpty>No fruit</ComboboxEmpty>
const noCountries = () => <SelectEmpty>No countries</SelectEmpty>

export default function EmptyStates() {
  return (
    <div>
      <Command>
        <CommandInput aria-label="Actions" />
        <CommandList renderEmptyState={noActions}>
          <CommandItem value="save">Save</CommandItem>
        </CommandList>
      </Command>
      <Combobox items={['Apple', 'Pear']}>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxList renderEmptyState={noFruit}>
            {item => <ComboboxItem value={item}>{item}</ComboboxItem>}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <Select>
        <SelectTrigger aria-label="Country"><SelectValue placeholder="Choose a country" /></SelectTrigger>
        <SelectPopover>
          <SelectInput aria-label="Search countries" />
          <SelectList renderEmptyState={noCountries}>
            <SelectItem value="cl">Chile</SelectItem>
          </SelectList>
        </SelectPopover>
      </Select>
    </div>
  )
}
