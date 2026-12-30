import { createSignal } from 'fict/advanced'
import {
  Combobox, ComboboxInput, ComboboxContent, ComboboxList, ComboboxItem,
  ComboboxChips, ComboboxChipList, ComboboxChip, ComboboxChipsInput,
} from '@/components/ui/combobox'

const packages = [
  { name: 'Fict', key: 'fict' },
  { name: 'Kit', key: 'kit' },
  { name: 'Hooks', key: 'hooks' },
]

export default function ComboboxChipsExample() {
  const keys = createSignal(['fict'])
  return (
    <form>
      <Combobox name="tools" aria-label="Tools" selectionMode="multiple" value={keys}
        onValueChange={next => { if (Array.isArray(next)) keys(next) }}>
        <ComboboxChips>
          <ComboboxChipList<typeof packages[number]>>
            {item => <ComboboxChip id={item.key}>{item.name}</ComboboxChip>}
          </ComboboxChipList>
          <ComboboxChipsInput />
        </ComboboxChips>
        <ComboboxContent>
          <ComboboxList>
            {packages.map(item => <ComboboxItem key={item.key} id={item.key} value={item}>{item.name}</ComboboxItem>)}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <Combobox aria-label="Package" defaultSelectedKey="hooks">
        <ComboboxInput />
        <ComboboxContent>
          <ComboboxList><ComboboxItem id="hooks">Hooks</ComboboxItem></ComboboxList>
        </ComboboxContent>
      </Combobox>
      <output>{keys().join(',')}</output>
    </form>
  )
}
