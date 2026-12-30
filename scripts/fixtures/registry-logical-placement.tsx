import { createSignal } from 'fict/advanced'
import { DirectionProvider, resolvePlacement } from '@/components/ui/direction'
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/ui/combobox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function LogicalPlacement() {
  const shift = createSignal(-28)
  return (
    <DirectionProvider dir="rtl">
      <div style={{ width: '200px', margin: '160px auto' }}>
        <Select>
          <SelectTrigger aria-label="Position" style={{ width: '200px' }}><SelectValue placeholder="Choose" /></SelectTrigger>
          <SelectContent placement="start top" offset={11} avoidCollisions={false}>
            <SelectItem value="a">Apple</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger aria-label="Edge" style={{ width: '160px' }}><SelectValue placeholder="Edge" /></SelectTrigger>
          <SelectContent placement="bottom end" crossOffset={-14} avoidCollisions={false}>
            <SelectItem value="a">Apricot</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger aria-label="Centered" style={{ width: '160px' }}><SelectValue placeholder="Centered" /></SelectTrigger>
          <SelectContent offset={8} crossOffset={12} avoidCollisions={false}>
            <SelectItem value="b">Banana</SelectItem>
          </SelectContent>
        </Select>
        <Combobox aria-label="Destination">
          <ComboboxInput />
          <ComboboxContent placement="end bottom" offset={9} avoidCollisions={false}>
            <ComboboxList><ComboboxItem value="Amsterdam">Amsterdam</ComboboxItem></ComboboxList>
          </ComboboxContent>
        </Combobox>
        <Combobox aria-label="Timezone" onKeyDown={event => { if (event.key === 'F2') shift(16) }}>
          <ComboboxInput />
          <ComboboxContent crossOffset={shift()} className="w-60" avoidCollisions={false}>
            <ComboboxList><ComboboxItem value="Toronto">Toronto</ComboboxItem></ComboboxList>
          </ComboboxContent>
        </Combobox>
        <Combobox aria-label="Region" dir="ltr">
          <ComboboxInput />
          <ComboboxContent placement="bottom end" crossOffset={-10} className="w-60" avoidCollisions={false}>
            <ComboboxList><ComboboxItem value="Berlin">Berlin</ComboboxItem></ComboboxList>
          </ComboboxContent>
        </Combobox>
        <output>{resolvePlacement('top left', 'rtl').align}/{resolvePlacement('top left', 'ltr').align}</output>
      </div>
    </DirectionProvider>
  )
}
