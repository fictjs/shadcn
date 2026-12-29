import { constructTable, type RowData, type Table, type TableFeatures, type TableOptions, type TableState } from '@tanstack/table-core'
import { FlexRender as renderPart, type FlexRenderProps } from '@tanstack/table-core/flex-render'
import type { TableAtomOptions, TableReactivityBindings } from '@tanstack/table-core/reactivity'
import { batch, createEffect, createMemo, createRoot, onDestroy, untrack, type FictNode } from 'fict'
import { createSignal, reactive } from 'fict/advanced'
import { Fragment, jsx } from 'fict/jsx-runtime'

type Subscription = { unsubscribe: () => void }
type Observer<T> = ((value: T) => void) | { next?: (value: T) => void }
type Update<T> = T | ((prev: T) => T)

/** One binding per table. Reads participate directly in the Fict graph. */
export function fictReactivity(): TableReactivityBindings {
  const subscriptions = new Set<Subscription>()
  let disposed = false

  function subscribeTo<T>(get: () => T) {
    return (observer: Observer<T>): Subscription => {
      if (disposed) return { unsubscribe() {} }
      let previous = untrack(get)
      const root = createRoot(() => createEffect(() => {
        const next = get()
        if (Object.is(previous, next)) return
        previous = next
        untrack(() => {
          if (typeof observer === 'function') observer(next)
          else observer.next?.(next)
        })
      }))
      const subscription = {
        unsubscribe() {
          if (subscriptions.delete(subscription)) root.dispose()
        },
      }
      subscriptions.add(subscription)
      return subscription
    }
  }

  function createWritableAtom<T>(initial: T, options?: TableAtomOptions<T>) {
    // Box values to preserve function-valued cells and explicit undefined writes.
    const state = createSignal({ value: initial })
    const get = () => state().value
    function set(update: Update<T>) {
      const prev = untrack(get)
      const next = typeof update === 'function' ? (update as (value: T) => T)(prev) : update
      if (!(options?.compare ?? Object.is)(prev, next)) state({ value: next })
    }
    return { get, set, subscribe: subscribeTo(get) }
  }

  function createReadonlyAtom<T>(compute: () => T, options?: TableAtomOptions<T>) {
    const value = createMemo(compute, { equals: options?.compare })
    const get = () => value()
    return { get, subscribe: subscribeTo(get) }
  }

  return {
    createOptionsStore: true,
    wrapExternalAtoms: true,
    createWritableAtom,
    createReadonlyAtom,
    untrack,
    batch,
    schedule(fn) { queueMicrotask(() => { if (!disposed) fn() }) },
    addSubscription(subscription) {
      if (disposed) subscription.unsubscribe()
      else subscriptions.add(subscription)
    },
    unmount() {
      if (disposed) return
      disposed = true
      for (const subscription of subscriptions) subscription.unsubscribe()
      subscriptions.clear()
    },
  }
}

export type FictTable<F extends TableFeatures, T extends RowData> = Table<F, T> & {
  readonly state: TableState<F>
}

/** Construct once inside a component or Fict root. Pass an accessor for changing data or controlled state. */
export function useTable<F extends TableFeatures, T extends RowData>(
  options: TableOptions<F, T> | (() => TableOptions<F, T>),
): FictTable<F, T> {
  const bindings = fictReactivity()
  onDestroy(() => bindings.unmount?.())
  function normalize(input: TableOptions<F, T>): TableOptions<F, T> {
    return {
      ...input,
      features: { ...input.features, coreReactivityFeature: bindings },
      ...(input.atoms ? { atoms: { ...input.atoms } } : {}),
    }
  }
  const initial = typeof options === 'function' ? untrack(options) : options
  const table = untrack(() => constructTable<F, T>(normalize(initial)))
  Object.defineProperty(table, 'state', { get: () => table.store.state })
  createEffect(() => {
    if (typeof options !== 'function') return
    const latest = options()
    untrack(() => table.setOptions(prev => ({ ...prev, ...latest, features: prev.features, atoms: prev.atoms })))
  })
  return table as FictTable<F, T>
}

export function FlexRender<F extends TableFeatures, T extends RowData, V = unknown>(
  props: FlexRenderProps<F, T, V>,
): FictNode {
  // A keyed row can keep its identity while the underlying cell changes.
  return jsx<{ children: () => FictNode }>(Fragment, { children: reactive(() => renderPart(props) as FictNode) })
}
