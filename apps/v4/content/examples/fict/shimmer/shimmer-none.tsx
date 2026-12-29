import { $state } from 'fict'
import { Button } from '@/components/ui/button'

export default function ShimmerNone() {
  let enabled = $state(true)
  return (
    <div class="flex items-center gap-4">
      <span class={enabled ? 'shimmer' : 'shimmer shimmer-none'}>Checking your files…</span>
      <Button variant="outline" aria-pressed={enabled} onClick={() => { enabled = !enabled }}>Animation</Button>
    </div>
  )
}
