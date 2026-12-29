import { Spinner } from '@/components/ui/spinner'
import { Item, ItemMedia, ItemContent, ItemTitle, ItemDescription } from '@/components/ui/item'

export default function SpinnerItemExample() {
  return (
    <Item variant="outline" class="w-full max-w-sm">
      <ItemMedia><Spinner aria-label="Uploading" /></ItemMedia>
      <ItemContent>
        <ItemTitle>Uploading report.pdf</ItemTitle>
        <ItemDescription>Keep this window open until the upload finishes.</ItemDescription>
      </ItemContent>
    </Item>
  )
}
