import { Select, SelectEmpty, SelectInput, SelectItem, SelectList, SelectPopover, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function SelectSearchDemo() {
  return (
    <Select>
      <SelectTrigger size="sm" class="w-56" aria-label="Time zone"><SelectValue placeholder="Choose a city" /></SelectTrigger>
      <SelectPopover placement="bottom start">
        <SelectInput placeholder="Find a city" />
        <SelectList>
          {['Berlin', 'London', 'Shanghai', 'Sydney', 'Tokyo'].map(city => (
            <SelectItem key={city} value={city}>{city}</SelectItem>
          ))}
          <SelectEmpty>No cities found.</SelectEmpty>
        </SelectList>
      </SelectPopover>
    </Select>
  )
}
