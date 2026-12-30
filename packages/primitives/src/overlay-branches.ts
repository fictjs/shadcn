import { useId } from '@fictjs/id'
import { createContext, Fragment, useContext, type FictNode, type FictVNode } from 'fict'
import { isReactive } from 'fict/advanced'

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

function element(node: unknown): node is FictVNode {
  return !!node && typeof node === 'object' && 'type' in node && 'props' in node
}

function children(node: unknown, list: unknown[] = []): unknown[] {
  if (isReactive(node)) return children(node(), list)
  if (Array.isArray(node)) {
    for (const child of node) children(child, list)
  } else if (element(node) && node.type === Fragment) {
    children(node.props?.children, list)
  } else if (node != null && typeof node !== 'boolean' && !(typeof node === 'string' && !node.trim())) {
    list.push(node)
  }
  return list
}

/** Recognize a trigger host followed by its matching panel. Never run an
 * arbitrary component or callback to discover its structure. A form around
 * both elements must travel with the fields when the panel is portalled. */
export function splitOverlayTrigger(node: unknown, panelType: unknown) {
  const parts = children(node)
  const first = parts[0]
  const form = parts.length === 1 && element(first) && first.type === 'form' ? first : undefined
  const pair = form ? children(form.props?.children) : parts
  const [host, panel] = pair
  if (pair.length !== 2 || !element(host) || !element(panel) || panel.type !== panelType) return
  const { children: body, ...options } = panel.props ?? {}
  const content: FictNode = form
    ? { ...form, props: { ...form.props, children: body } }
    : body as FictNode
  return { host, options, content }
}
