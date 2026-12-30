import { $state } from 'fict'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const colors = [
  { value: 'red', label: 'Scarlet' },
  { value: 'green', label: 'Emerald' },
  { value: 'blue', label: 'Indigo' },
]

export default function MultipleExample() {
  let selection = $state<string[]>(['pear'])
  let changes = $state(0)
  return (
    <form id="filters" aria-label="Filters" onChange={() => { changes++ }}>
      <Select name="colors" multiple items={colors} required defaultValue={['red', 'red']}>
        <SelectTrigger aria-label="Colors"><SelectValue placeholder="None" /></SelectTrigger>
        <SelectContent>
          {colors.map(color => (
            <SelectItem key={color.value} class="color-option" value={color.value} disabled={color.value === 'green'}>{color.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select name="fruits" form="filters" multiple value={selection} onValueChange={next => { selection = next }}>
        <SelectTrigger aria-label="Fruit">
          <SelectValue>{values => values.length + ' fruits'}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="pear">Pear</SelectItem>
          <SelectItem value="berry">Berry</SelectItem>
        </SelectContent>
      </Select>
      <Select name="ignored" multiple disabled defaultValue={['test']}>
        <SelectTrigger aria-label="Disabled"><SelectValue /></SelectTrigger>
      </Select>
      <button type="reset">Reset</button>
      <button type="button" onClick={() => { selection = [] }}>Clear</button>
      <output>{changes}</output>
    </form>
  )
}
