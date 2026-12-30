import { createMemo, untrack } from 'fict'
import { createSignal } from 'fict/advanced'

export type Key = string | number
export type SelectionMode = 'none' | 'single' | 'multiple'
export type Selection<K extends Key = Key> = 'all' | Set<K>
type Source<T> = T | (() => T)
type Input<K extends Key> = 'all' | Iterable<K>

export interface KeySelectionOptions<K extends Key = Key> {
  selectionMode?: SelectionMode
  selectedKeys?: Source<Input<K> | undefined>
  defaultSelectedKeys?: Input<K>
  onSelectionChange?: (keys: Selection<K>) => void
  disabledKeys?: Source<Iterable<K>>
  disallowEmptySelection?: boolean
  /** Ordered collection used for ranges and removing an item from "all". */
  keys?: Source<Iterable<K>>
}

function read<T>(value: Source<T>): T {
  return typeof value === 'function' ? (value as () => T)() : value
}

function copy<K extends Key>(keys: Input<K>): Selection<K> {
  return keys === 'all' ? 'all' : new Set(keys)
}

function same<K extends Key>(a: Selection<K>, b: Selection<K>) {
  if (a === 'all' || b === 'all') return a === b
  if (a.size !== b.size) return false
  for (const key of a) if (!b.has(key)) return false
  return true
}

/** Selection shared by menus and tables. Keep stable keys across sorting,
 * including keys that are temporarily absent from a filtered collection. */
export function createKeySelection<K extends Key = Key>(options: KeySelectionOptions<K>) {
  const mode = () => options.selectionMode ?? 'single'
  const initial = untrack(() => copy(options.defaultSelectedKeys ?? []))
  const local = createSignal<Selection<K>>(initial)
  const disabled = createMemo(() => new Set(read(options.disabledKeys) ?? []))
  const controlled = createMemo(() => {
    const input = read(options.selectedKeys)
    return input === undefined ? undefined : copy(input)
  })
  const current = createMemo<Selection<K>>(() => {
    if (mode() === 'none') return new Set()
    const keys = controlled() ?? local()
    if (mode() === 'multiple') return keys
    if (keys !== 'all' && keys.size <= 1) return keys
    const [first] = keys === 'all' ? available() : keys
    return new Set(first == null ? [] : [first])
  })
  let anchor: K | undefined

  function available() {
    return Array.from(read(options.keys) ?? []).filter(key => !disabled().has(key))
  }

  function has(key: K) {
    const keys = current()
    return keys === 'all' ? !disabled().has(key) : keys.has(key)
  }

  function commit(next: Selection<K>) {
    if (mode() === 'none' || same(current(), next)) return false
    if (options.disallowEmptySelection && next !== 'all' && next.size === 0) return false
    if (controlled() === undefined) local(next)
    options.onSelectionChange?.(copy(next))
    return true
  }

  function toggle(key: K, range = false) {
    if (mode() === 'none' || disabled().has(key)) return false
    if (mode() === 'single') return commit(new Set(has(key) ? [] : [key]))
    if (range && anchor !== undefined) {
      const order = available()
      const first = order.indexOf(anchor)
      const last = order.indexOf(key)
      if (first >= 0 && last >= 0) {
        return commit(new Set(order.slice(Math.min(first, last), Math.max(first, last) + 1)))
      }
    }
    const previous = current()
    if (previous === 'all' && !options.keys) return false
    const next = new Set(previous === 'all' ? available() : previous)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    anchor = key
    return commit(next)
  }

  function clear() {
    anchor = undefined
    return commit(new Set())
  }

  function selectAll() {
    if (mode() !== 'multiple' || !options.keys || !available().length) return false
    anchor = undefined
    return commit('all')
  }

  return {
    mode, has, toggle, selectAll, clear,
    isDisabled: (key: K) => disabled().has(key),
    selectedKeys: () => copy(current()),
  }
}
