import { Marker, MarkerContent } from '@/components/ui/marker'

export default function MarkerSeparatorExample() {
  return (
    <Marker variant="separator" class="max-w-sm">
      <MarkerContent><time dateTime="2026-05-15">Friday, May 15</time></MarkerContent>
    </Marker>
  )
}
