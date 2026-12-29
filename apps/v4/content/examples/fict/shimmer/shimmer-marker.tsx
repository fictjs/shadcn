import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker'
import { Spinner } from '@/components/ui/spinner'

export default function ShimmerMarker() {
  return (
    <Marker role="status">
      <MarkerIcon><Spinner size="sm" /></MarkerIcon>
      <MarkerContent class="shimmer">Reading three documents</MarkerContent>
    </Marker>
  )
}
