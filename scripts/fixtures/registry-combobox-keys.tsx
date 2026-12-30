import { createSignal } from 'fict/advanced'
import {
  Combobox, ComboboxInput, ComboboxContent, ComboboxList, ComboboxItem, ComboboxEmpty,
} from '@/components/ui/combobox'

function Empty() {
  return <ComboboxEmpty>No tickers</ComboboxEmpty>
}

export default function ComboboxKeys() {
  const current = createSignal<string | null>('APL')
  return (
    <form>
      <Combobox name="ticker" aria-label="Ticker" isInvalid={!current()} selectedKey={current}
        onSelectionChange={key => current(key)} allowsEmptyCollection>
        <ComboboxInput showClear />
        <ComboboxContent>
          <ComboboxList renderEmptyState={Empty}>
            <ComboboxItem id="APL">APL</ComboboxItem>
            <ComboboxItem id="CLD" isDisabled>CLD</ComboboxItem>
            <ComboboxItem id="FCT">FCT</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <Combobox aria-label="Exchange" allowsEmptyCollection={false}>
        <ComboboxInput />
        <ComboboxContent>
          <ComboboxList><ComboboxItem id="APL">APL</ComboboxItem></ComboboxList>
        </ComboboxContent>
      </Combobox>
      <Combobox isDisabled aria-label="Fixed" defaultSelectedKey="APL">
        <ComboboxInput />
      </Combobox>
      <output>{current() ?? 'none'}</output>
    </form>
  )
}
