import { Item, ItemContent, ItemGroup, ItemTitle, ItemDescription, ItemMedia } from '@/components/ui/item'
import { InboxIcon } from '@/lib/example-icons'

export default function OutlineItemGroupExample() {
  return (
    <ItemGroup class="w-full max-w-sm gap-2">
      {['First', 'Second', 'Third'].map((label, index) => (
        <Item key={label} variant="outline">
          <ItemMedia variant="icon">
            <InboxIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Item {index + 1}</ItemTitle>
            <ItemDescription>{label} item with icon.</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  )
}
