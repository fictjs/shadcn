import { Button } from '@/components/ui/button'
import { Item, ItemContent, ItemGroup, ItemTitle, ItemDescription, ItemActions } from '@/components/ui/item'

export default function MutedItemGroupExample() {
  return (
    <ItemGroup class="w-full max-w-sm gap-2">
      {['First', 'Second', 'Third'].map((label, index) => (
        <Item key={label} variant="muted">
          <ItemContent>
            <ItemTitle>Item {index + 1}</ItemTitle>
            <ItemDescription>{label} item in muted group.</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm">
              Action
            </Button>
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  )
}
