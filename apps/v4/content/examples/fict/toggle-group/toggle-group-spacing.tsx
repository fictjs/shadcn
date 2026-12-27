import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

const directions = ['top', 'bottom', 'left', 'right'] as const

export default function ToggleGroupSpacingExample() {
  return (
    <ToggleGroup type="single" size="sm" defaultValue="top" variant="outline" spacing={2}>
      {directions.map(value => <ToggleGroupItem key={value} value={value} aria-label={`Toggle ${value}`}>{value[0].toUpperCase() + value.slice(1)}</ToggleGroupItem>)}
    </ToggleGroup>
  )
}
