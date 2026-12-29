import { onDestroy, onMount } from 'fict'
import { createSignal } from 'fict/advanced'
import { subscribeIsMobile } from '@/lib/hooks/is-mobile'

/** Read the returned accessor inside a binding. The server and first render agree. */
export function useIsMobile(query = '(max-width: 767px)') {
  const mobile = createSignal(false)
  let unsubscribe: (() => void) | undefined
  onMount(() => {
    unsubscribe = subscribeIsMobile(matches => mobile(matches), query)
  })
  onDestroy(() => unsubscribe?.())
  return () => mobile()
}
