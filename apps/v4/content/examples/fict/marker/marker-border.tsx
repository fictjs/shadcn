import { Marker, MarkerContent } from '@/components/ui/marker'

export default function MarkerBorderExample() {
  return (
    <Marker variant="border" class="max-w-sm border-primary text-primary">
      <MarkerContent>2 new messages</MarkerContent>
    </Marker>
  )
}
