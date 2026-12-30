import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxEmpty, ComboboxItem, ComboboxList, ComboboxValue } from '@/components/ui/combobox'

const frameworks = ['Next.js', 'SvelteKit', 'Nuxt.js', 'Remix', 'Astro'] as const

export default function ComboboxMultipleExample() {
  return (
    <Combobox multiple autoHighlight defaultValue={['Next.js']}>
      <ComboboxChips class="w-full max-w-xs"><ComboboxValue>{values => <>{values.map(value => <ComboboxChip key={value} value={value}>{value}</ComboboxChip>)}<ComboboxChipsInput aria-label="Frameworks" /></>}</ComboboxValue></ComboboxChips>
      <ComboboxContent><ComboboxEmpty>No items found.</ComboboxEmpty><ComboboxList>{frameworks.map(item => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>)}</ComboboxList></ComboboxContent>
    </Combobox>
  )
}
