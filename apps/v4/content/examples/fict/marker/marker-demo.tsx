import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker'

export default function MarkerDemo() {
  return (
    <div class="w-full max-w-sm">
      <Marker variant="separator"><MarkerContent>Yesterday</MarkerContent></Marker>
      <p class="py-3 text-sm">The design handoff is complete.</p>
      <Marker variant="border" class="text-primary">
        <MarkerIcon>●</MarkerIcon>
        <MarkerContent>3 unread messages</MarkerContent>
      </Marker>
    </div>
  )
}
