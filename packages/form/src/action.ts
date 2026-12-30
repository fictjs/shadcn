import { batch, onDestroy, untrack } from 'fict'
import { createSignal } from 'fict/advanced'

export type FormAction<S> = (previous: S, data: FormData, signal: AbortSignal) => S | Promise<S>

type FormSubmitEvent = {
  currentTarget: HTMLFormElement
  preventDefault: () => void
  submitter?: HTMLElement | null
}

/** Runs an application action with a snapshot of the successful form controls. */
export function createFormAction<S>(action: FormAction<S>, initial: S) {
  const state = createSignal(initial)
  const pending = createSignal(false)
  const error = createSignal<unknown>(undefined)
  let active: { cancel: () => void } | undefined
  let disposed = false

  async function dispatch(data: FormData) {
    if (active || disposed) return
    const controller = new AbortController()
    let release!: () => void
    const cancelled = new Promise<void>(resolve => { release = resolve })
    const request = { cancel() { release(); controller.abort() } }
    active = request
    batch(() => {
      error(undefined)
      pending(true)
    })
    try {
      if (active !== request) return
      const result = Promise.resolve(action(untrack(state), data, controller.signal))
      await Promise.race([result.then(value => {
        if (active === request) state(value)
      }), cancelled])
    } catch (cause) {
      if (active === request) error(cause)
    } finally {
      if (active === request) {
        active = undefined
        pending(false)
      }
    }
  }

  function submit(event: FormSubmitEvent) {
    event.preventDefault()
    return dispatch(new FormData(event.currentTarget, event.submitter))
  }

  function cancel() {
    const request = active
    active = undefined
    pending(false)
    request?.cancel()
  }

  function reset() {
    if (disposed) return
    batch(() => {
      state(initial)
      error(undefined)
      // An abort listener can dispatch again synchronously.
      cancel()
    })
  }

  function dispose() {
    disposed = true
    cancel()
  }

  return {
    state: () => state(),
    pending: () => !disposed && pending(),
    error: () => error(),
    dispatch, submit, reset, dispose,
  }
}

export function useFormAction<S>(action: FormAction<S>, initial: S) {
  const binding = untrack(() => createFormAction(action, initial))
  onDestroy(binding.dispose)
  return binding
}
