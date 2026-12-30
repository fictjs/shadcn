import { $state } from 'fict'
import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker'
import { GitBranchIcon, RotateCcwIcon } from '@/lib/example-icons'

export default function MarkerLinkButtonExample() {
  let reverted = $state(false)
  return (
    <div class="w-full max-w-sm">
      <Marker asChild>
        <a href="https://github.com/fictjs/shadcn/pulls" class="hover:underline">
          <MarkerIcon>
            <GitBranchIcon />
          </MarkerIcon>
          <MarkerContent>View pull requests</MarkerContent>
        </a>
      </Marker>
      <Marker asChild>
        <button
          type="button"
          onClick={() => {
            reverted = !reverted
          }}
        >
          <MarkerIcon>
            <RotateCcwIcon />
          </MarkerIcon>
          <MarkerContent>{reverted ? 'Restore this change' : 'Revert this change'}</MarkerContent>
        </button>
      </Marker>
    </div>
  )
}
