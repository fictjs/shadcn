import { createSignal } from 'fict/advanced'

export interface SortableOptions {
  /** The currently visible order, scoped to one list or table page. */
  ids: () => readonly string[]
  label?: (id: string) => string
  disabled?: () => boolean
  onMove: (from: string, to: string) => void
}

/** Reorder by identity without losing the positions of other, filtered-out items. */
export function moveItem<T>(items: readonly T[], id: (item: T) => string, from: string, to: string, visible?: readonly string[]): T[] {
  const result = items.slice()
  if (from === to) return result
  const positions = new Map(items.map((item, index) => [id(item), index]))
  const keys = visible ?? Array.from(positions.keys())
  const a = keys.indexOf(from)
  const b = keys.indexOf(to)
  if (a < 0 || b < 0 || positions.size !== items.length || new Set(keys).size !== keys.length ||
    keys.some(key => !positions.has(key))) return result
  const reordered = keys.map(key => items[positions.get(key)!])
  reordered.splice(b, 0, reordered.splice(a, 1)[0])
  keys.forEach((key, index) => { result[positions.get(key)!] = reordered[index] })
  return result
}

/** Place data-sortable-list on the container and data-sortable-id on each row.
 * Attach handle(id) to a touch-action:none button and announce status() in a live region.
 */
export function useSortable(options: SortableOptions) {
  const active = createSignal<string | null>(null)
  const over = createSignal<string | null>(null)
  const status = createSignal('')
  let pointer: number | null = null
  let initial: readonly string[] = []

  function valid() {
    const ids = options.ids()
    return !options.disabled?.() && ids.length === initial.length && ids.every((id, i) => initial[i] === id)
  }
  function speak(id: string, action: string, index: number) {
    status((options.label?.(id) ?? id) + ' ' + action + ' · ' + (index + 1) + ' of ' + initial.length)
  }
  function begin(id: string, pointerId: number | null) {
    if (active() !== null || options.disabled?.()) return false
    initial = [...options.ids()]
    const i = initial.indexOf(id)
    if (i < 0 || initial.length < 2 || new Set(initial).size !== initial.length) return false
    pointer = pointerId
    active(id)
    over(id)
    speak(id, 'picked up', i)
    return true
  }
  function target(id: string | null) {
    const current = active()
    if (current === null || id === over()) return
    over(id)
    if (id !== null) speak(current, 'moving', initial.indexOf(id))
  }
  function finish(commit: boolean) {
    const from = active()
    const to = over()
    if (from === null) return
    const move = commit && to !== null && valid()
    active(null)
    over(null)
    pointer = null
    if (move) {
      speak(from, 'dropped', initial.indexOf(to))
      if (from !== to) options.onMove(from, to)
    } else status('Move cancelled')
    initial = []
  }

  function locate(event: PointerEvent) {
    const button = event.currentTarget as HTMLElement
    const row = button.ownerDocument.elementFromPoint(event.clientX, event.clientY)?.closest('[data-sortable-id]')
    const list = button.closest('[data-sortable-list]')
    const id = row?.getAttribute('data-sortable-id')
    return list && id != null && initial.includes(id) && row?.closest('[data-sortable-list]') === list ? id : null
  }
  function handle(id: string) {
    const dragging = (event: PointerEvent) => active() === id && event.pointerId === pointer
    return {
      onPointerDown(event: PointerEvent) {
        if (!event.isPrimary || event.button !== 0 || !begin(id, event.pointerId)) return
        const button = event.currentTarget as HTMLElement
        button.setPointerCapture(event.pointerId)
      },
      onPointerMove(event: PointerEvent) {
        if (dragging(event)) target(locate(event))
      },
      onPointerUp(event: PointerEvent) {
        if (!dragging(event)) return
        target(locate(event))
        finish(true)
      },
      onPointerCancel(event: PointerEvent) { if (dragging(event)) finish(false) },
      onLostPointerCapture(event: PointerEvent) { if (dragging(event)) finish(false) },
      onBlur() { if (pointer === null && active() === id) finish(false) },
      onKeyDown(event: KeyboardEvent) {
        if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return
        const key = event.key
        const toggle = key === ' ' || key === 'Enter'
        if (active() === null) {
          if (toggle && !event.repeat && begin(id, null)) event.preventDefault()
          return
        }
        if (active() !== id) return
        if (key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          finish(false)
          return
        }
        if (pointer !== null) return
        if (toggle) {
          event.preventDefault()
          if (!event.repeat) finish(true)
          return
        }
        const current = initial.indexOf(over() ?? id)
        const last = initial.length - 1
        const next = key === 'ArrowUp' ? current - 1 : key === 'ArrowDown' ? current + 1
          : key === 'Home' ? 0 : key === 'End' ? last : null
        if (next === null) return
        event.preventDefault()
        if (!valid()) finish(false)
        else target(initial[Math.max(0, Math.min(last, next))])
      },
    }
  }

  return { active: () => active(), over: () => over(), status: () => status(), handle, cancel: () => finish(false) }
}
