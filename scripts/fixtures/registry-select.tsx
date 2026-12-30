import {
  Select, SelectEmpty, SelectInput, SelectItem, SelectList, SelectPopover,
  SelectScrollDownButton, SelectScrollUpButton, SelectTrigger, SelectValue,
} from '@/components/ui/select'

export default function SelectTest() {
  const options = ['Berlin', 'London', 'Shanghai', 'Sydney', 'Tokyo']
  return (
    <form aria-label="Locations">
      <Select name="city" defaultValue="london">
        <SelectTrigger aria-label="City"><SelectValue /></SelectTrigger>
        <SelectPopover alignItemWithTrigger={false} sideOffset={8}>
          <SelectInput placeholder="Find a city" />
          <SelectScrollUpButton />
          <SelectList style={{ maxHeight: '80px', overflowY: 'auto' }}>
            {options.map(city => (
              <SelectItem key={city} style={{ height: '36px' }} value={city.toLowerCase()} disabled={city === 'Shanghai'}>{city}</SelectItem>
            ))}
            <SelectEmpty>No cities found.</SelectEmpty>
          </SelectList>
          <SelectScrollDownButton />
        </SelectPopover>
      </Select>
      <button type="reset">Reset</button>
      <Select placeholder="Pick a province">
        <SelectTrigger aria-label="Province"><SelectValue /></SelectTrigger>
      </Select>
      <Select placeholder="Pick a region">
        <SelectTrigger aria-label="Region"><SelectValue placeholder="Any region" /></SelectTrigger>
      </Select>
    </form>
  )
}
