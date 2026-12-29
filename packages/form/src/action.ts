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
  let active: AbortController | undefined
  let disposed = false

  async function dispatch(data: FormData) {
    if (active || disposed) return
    const request = new AbortController()
    active = request
    batch(() => {
      error(undefined)
      pending(true)
    })
    try {
      const result = await action(untrack(state), data, request.signal)
      if (active === request) state(result)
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
    request?.abort()
  }

  function reset() {
    if (disposed) return
    cancel()
    batch(() => {
      state(initial)
      error(undefined)
      pending(false)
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
