import {
  Combobox, ComboboxChipList, ComboboxChips, ComboboxChipsInput,
  ComboboxCollection, ComboboxContent, ComboboxEmpty, ComboboxGroup, ComboboxItem,
  ComboboxLabel, ComboboxList, useComboboxAnchor,
} from '@/components/ui/combobox'

const cities = ['Boston', 'Chicago', 'Seattle']

export default function ComboboxCollectionDemo() {
  const anchor = useComboboxAnchor()
  return (
    <Combobox multiple items={cities} defaultValue={['Chicago']} autoHighlight class="w-72">
      <ComboboxChips ref={anchor}>
        <ComboboxChipList />
        <ComboboxChipsInput aria-label="Add city" placeholder="Add a city" />
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>No cities found.</ComboboxEmpty>
        <ComboboxList>
          <ComboboxGroup items={cities}>
            <ComboboxLabel>United States</ComboboxLabel>
            <ComboboxCollection>{city => <ComboboxItem key={city} value={city}>{city}</ComboboxItem>}</ComboboxCollection>
          </ComboboxGroup>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
