import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

export default function ToggleGroupSingleExample() {
  return (
    <ToggleGroup type="single" defaultValue="center" variant="outline" aria-label="Formatting">
      <ToggleGroupItem value="left" aria-label="Left">Left</ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Center">Center</ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Right">Right</ToggleGroupItem>
    </ToggleGroup>
  )
}
