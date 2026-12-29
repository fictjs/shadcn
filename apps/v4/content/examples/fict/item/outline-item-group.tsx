import { Item, ItemContent, ItemGroup, ItemTitle, ItemDescription } from '@/components/ui/item'

export default function OutlineItemGroupExample() {
  return (
    <ItemGroup class="w-full max-w-sm gap-2">
      {['Personal', 'Work', 'Travel'].map((label, i) => (
        <Item key={label} variant="outline" size="sm">
          <ItemContent>
            <ItemTitle>{label}</ItemTitle>
            <ItemDescription>{[3, 12, 6][i]} notes</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  )
}
