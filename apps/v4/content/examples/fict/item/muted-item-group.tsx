import { Item, ItemContent, ItemGroup, ItemTitle, ItemDescription } from '@/components/ui/item'

export default function MutedItemGroupExample() {
  return (
    <ItemGroup class="w-full max-w-sm gap-2">
      {['Personal', 'Work', 'Travel'].map((label, i) => (
        <Item key={label} variant="muted" size="sm">
          <ItemContent>
            <ItemTitle>{label}</ItemTitle>
            <ItemDescription>{[3, 12, 6][i]} notes</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  )
}
