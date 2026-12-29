import { Select, SelectEmpty, SelectGroup, SelectInput, SelectItem, SelectLabel, SelectList, SelectPopover, SelectTrigger, SelectValue } from '@/components/ui/select'

const continents = [
  { name: 'Africa', countries: [{ code: 'ci', name: 'Côte d’Ivoire' }, { code: 'ke', name: 'Kenya' }] },
  { name: 'Asia', countries: [{ code: 'cn', name: 'China' }, { code: 'jp', name: 'Japan' }] },
  { name: 'Europe', countries: [{ code: 'fr', name: 'France' }, { code: 'gb', name: 'United Kingdom' }] },
]

export default function SelectAutocompleteExample() {
  return (
    <Select>
      <SelectTrigger class="w-56" aria-label="Country"><SelectValue placeholder="Select country" /></SelectTrigger>
      <SelectPopover placement="bottom start">
        <SelectInput placeholder="Find a country" />
        <SelectList>
          {continents.map(region => (
            <SelectGroup key={region.name}>
              <SelectLabel>{region.name}</SelectLabel>
              {region.countries.map(country => (
                <SelectItem key={country.code} value={country.code} textValue={country.name}>{country.name}</SelectItem>
              ))}
            </SelectGroup>
          ))}
          <SelectEmpty>No countries found.</SelectEmpty>
        </SelectList>
      </SelectPopover>
    </Select>
  )
}
