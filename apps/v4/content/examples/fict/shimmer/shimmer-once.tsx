import { $state } from 'fict'
import { Button } from '@/components/ui/button'

export default function ShimmerOnce() {
  let run = $state(0)
  return (
    <div class="flex items-center gap-4">
      {[run].map(id => <span key={id} class="shimmer shimmer-duration-1100 shimmer-once">Response ready</span>)}
      <Button variant="outline" onClick={() => { run++ }}>Replay</Button>
    </div>
  )
}
