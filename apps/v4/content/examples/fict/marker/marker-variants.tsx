import { Marker, MarkerContent } from '@/components/ui/marker'

export default function MarkerVariantsExample() {
  return (
    <div class="w-full max-w-sm">
      <Marker><MarkerContent>Today</MarkerContent></Marker>
      <Marker variant="separator"><MarkerContent>Unread</MarkerContent></Marker>
      <Marker variant="border"><MarkerContent>Last seen here</MarkerContent></Marker>
    </div>
  )
}
