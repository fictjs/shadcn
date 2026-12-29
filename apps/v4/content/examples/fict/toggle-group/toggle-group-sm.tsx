import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

export default function ToggleGroupSmExample() {
  return (
    <ToggleGroup type="multiple" size="sm" variant="outline" aria-label="Formatting">
      <ToggleGroupItem value="bold" aria-label="Bold">Bold</ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic">Italic</ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline">Underline</ToggleGroupItem>
    </ToggleGroup>
  )
}
