import { useId } from '@fictjs/id'
import { createContext, useContext } from 'fict'

/** Space-separated owner IDs survive a portal without a shared DOM parent. */
export const OverlayOwners = createContext('')

export function useOverlayOwners(): string | undefined {
  return useContext(OverlayOwners) || undefined
}

type OutsideEvent = { detail: { originalEvent: Event }; preventDefault(): void }

function isOwned(target: EventTarget | null, id: string) {
  if (!target || !('closest' in target) || typeof target.closest !== 'function') return false
  const element = target.closest('[data-overlay-owners]') as Element | null
  return element?.getAttribute('data-overlay-owners')?.split(' ').includes(id) === true
}

/** Call once per dismissible surface. Only its own descendants are inside. */
export function useOverlayBranch() {
  const owners = useOverlayOwners()
  const id = useId()()
  const descendants = owners ? owners + ' ' + id : id

  function guard<E extends OutsideEvent>(onOutside?: (event: E) => void) {
    return (event: E) => {
      const original = event.detail.originalEvent
      if (isOwned(original.target, id) || original.composedPath?.().some(target => isOwned(target, id))) {
        event.preventDefault()
        return
      }
      onOutside?.(event)
    }
  }

  return { owners, descendants, guard }
}
