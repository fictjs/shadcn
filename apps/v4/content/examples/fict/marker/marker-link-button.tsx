import { $state } from 'fict'
import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker'

export default function MarkerLinkButtonExample() {
  let reverted = $state(false)
  return (
    <div class="w-full max-w-sm">
      <Marker asChild>
        <a href="https://github.com/fictjs/shadcn" class="hover:underline">
          <MarkerIcon>↗</MarkerIcon><MarkerContent>View repository</MarkerContent>
        </a>
      </Marker>
      <Marker asChild>
        <button type="button" onClick={() => { reverted = !reverted }}>
          <MarkerIcon>↶</MarkerIcon>
          <MarkerContent>{reverted ? 'Restore this change' : 'Revert this change'}</MarkerContent>
        </button>
      </Marker>
    </div>
  )
}
