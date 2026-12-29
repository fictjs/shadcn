import { Marker, MarkerContent } from '@/components/ui/marker'

export default function MarkerShimmerExample() {
  return (
    <div class="w-full max-w-sm">
      <Marker role="status">
        <MarkerContent class="shimmer">Retrieving documents</MarkerContent>
      </Marker>
      <Marker role="status" variant="separator">
        <MarkerContent class="shimmer shimmer-reverse">Reading four files</MarkerContent>
      </Marker>
    </div>
  )
}
