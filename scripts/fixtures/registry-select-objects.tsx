import { createSignal } from 'fict/advanced'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const people = [
  { id: 13, label: 'Ada' },
  { id: 17, label: 'Grace' },
]
type Person = (typeof people)[number]
const key = (person: Person) => 'person-' + person.id

function People() {
  return (
    <SelectContent>
      {people.map(person => <SelectItem key={person.id} value={person}>{person.label}</SelectItem>)}
    </SelectContent>
  )
}

export default function ObjectValues() {
  const current = createSignal<Person | null>(null)
  const original = createSignal(false)
  return (
    <form aria-label="Assignments">
      <Select name="owner" itemToStringValue={key} defaultValue={people[0]} items={people}
        onValueChange={next => original(next === people[1])}>
        <SelectTrigger aria-label="Owner"><SelectValue /></SelectTrigger>
        <People />
      </Select>
      <Select name="reviewer" itemToStringValue={key} value={current} placeholder="Choose a reviewer"
        onValueChange={next => current(next)}>
        <SelectTrigger aria-label="Reviewer">
          <SelectValue>{(person: Person) => <b>{person.label} #{person.id}</b>}</SelectValue>
        </SelectTrigger>
        <People />
      </Select>
      <output>{original() ? 'original' : 'other'}</output>
      <button type="button" onClick={() => current({ ...people[0] })}>Reassign</button>
      <button type="button" onClick={() => current(null)}>Clear</button>
      <button type="reset">Reset</button>
    </form>
  )
}
