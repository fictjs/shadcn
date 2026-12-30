import { $state, onMount, onDestroy } from 'fict'
import { isMobile, subscribeIsMobile } from '@/lib/hooks/is-mobile'
import { Button } from '@/components/ui/button'

export default function IsMobileDemoExample() {
  let compact = $state(false)
  let snapshot = $state('None')
  let unsubscribe: (() => void) | undefined
  onMount(() => {
    unsubscribe = subscribeIsMobile(value => { compact = value })
  })
  onDestroy(() => unsubscribe?.())
  return (
    <div class="flex flex-wrap items-center gap-3">
      <Button variant="outline" onClick={() => snapshot = isMobile() ? 'Compact' : 'Wide'}>Measure</Button>
      <output>Now: {compact ? 'Compact' : 'Wide'} · Last measurement: {snapshot}</output>
    </div>
  )
}
