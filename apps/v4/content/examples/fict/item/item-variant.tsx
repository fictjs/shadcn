import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '@/components/ui/item'
import { InboxIcon } from '@/lib/example-icons'

const variants = [
  ['default', 'Default Variant', 'Transparent background with no border.'],
  ['outline', 'Outline Variant', 'Outlined style with a visible border.'],
  ['muted', 'Muted Variant', 'Muted background for secondary content.'],
] as const

export default function ItemVariantExample() {
  return (
    <ItemGroup class="w-full max-w-md">
      {variants.map(([variant, title, description]) => (
        <Item key={variant} variant={variant}>
          <ItemMedia variant="icon">
            <InboxIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>{description}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  )
}
