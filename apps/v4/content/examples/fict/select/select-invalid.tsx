import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export default function SelectInvalidExample() {
  return (
    <div class="grid w-full max-w-48 gap-2">
      <label>Fruit</label>
      <Select>
        <SelectTrigger aria-label="Fruit" aria-invalid="true">
          <SelectValue placeholder="Select a fruit" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {['Apple', 'Banana', 'Blueberry', 'Grapes', 'Pineapple'].map(fruit => (
              <SelectItem key={fruit} value={fruit.toLowerCase()}>{fruit}</SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <p class="text-sm text-destructive">Please select a fruit.</p>
    </div>
  )
}
