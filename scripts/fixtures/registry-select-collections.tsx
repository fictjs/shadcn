import { createSignal } from 'fict/advanced'
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue, type SelectValueState,
} from '@/components/ui/select'

const items = [
  { value: 'gb', label: 'London', country: 'UK' },
  { value: 'jp', label: 'Tokyo', country: 'Japan' },
  { value: 'mx', label: 'Oaxaca', country: 'Mexico' },
]

export default function SelectCollections() {
  const values = createSignal(['jp'])
  return (
    <form>
      <Select name="cities" aria-label="Cities" selectionMode="multiple" value={values} onChange={keys => values(keys)}>
        <SelectTrigger>
          <SelectValue<SelectValueState<typeof items[number]>>>
            {state => state.length === 0 ? 'Choose cities'
              : state.length === 1 ? state.selectedItems[0]?.country : state.selectedText}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup items={items}>
            {item => <SelectItem id={item.value} isDisabled={item.country === 'Mexico'}>{item.label}</SelectItem>}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select defaultValue="gb" aria-label="Destination">
        <SelectTrigger><SelectValue>{({ defaultChildren }) => defaultChildren}</SelectValue></SelectTrigger>
        <SelectContent>
          <SelectGroup items={items}>{item => <SelectItem id={item.value}>{item.label}</SelectItem>}</SelectGroup>
        </SelectContent>
      </Select>
      <Select selectionMode="multiple" defaultValue={['mx', 'jp']} aria-label="Mapped">
        <SelectTrigger><SelectValue>{state => state.selectedText}</SelectValue></SelectTrigger>
        <SelectContent>
          {items.map(item => (
            <SelectItem key={item.value} id={item.value} textValue={item.country}>{item.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <button type="button" onClick={() => values([])}>Clear</button>
      <output>{Object.keys(values()).join(',')}</output>
    </form>
  )
}
