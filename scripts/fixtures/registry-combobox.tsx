import {
  Combobox, ComboboxChipList, ComboboxChips, ComboboxChipsInput,
  ComboboxCollection, ComboboxContent, ComboboxEmpty, ComboboxGroup,
  ComboboxInput, ComboboxItem, ComboboxList, useComboboxAnchor,
} from '@/components/ui/combobox'

const cities = [
  { id: 'ams', label: 'Amsterdam' },
  { id: 'ber', label: 'Berlin' },
  { id: 'lon', label: 'London' },
]
type City = typeof cities[number]

export default function ComboTest() {
  const anchor = useComboboxAnchor()
  return (
    <form aria-label="Cities">
      <Combobox items={cities} name="route" multiple autoHighlight defaultValue={[cities[0]]}>
        <ComboboxChips ref={anchor} style={{ width: '240px', marginLeft: '64px', marginBottom: '30px' }}>
          <ComboboxChipList />
          <ComboboxChipsInput aria-label="Route" />
        </ComboboxChips>
        <ComboboxContent anchor={anchor} placement="bottom start" offset={10} crossOffset={6}>
          <ComboboxEmpty>No matches</ComboboxEmpty>
          <ComboboxList>
            <ComboboxGroup items={cities}>
              <ComboboxCollection<City>>
                {city => <ComboboxItem key={city.id} value={city} disabled={city.id === 'ber'}>{city.label}</ComboboxItem>}
              </ComboboxCollection>
            </ComboboxGroup>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <Combobox items={cities} name="destination">
        <ComboboxInput aria-label="Destination" showClear />
        <ComboboxContent>
          <ComboboxList<City>>{city => <ComboboxItem value={city} key={city.id}>{city.label}</ComboboxItem>}</ComboboxList>
        </ComboboxContent>
      </Combobox>
      <button type="reset">Clear</button>
    </form>
  )
}
