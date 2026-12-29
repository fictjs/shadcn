import type { FictNode } from 'fict'

export type ToastVariant = 'default' | 'success' | 'info' | 'warning' | 'error' | 'promise' | 'loading'
export type ToastPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
export type ToastDismissReason = 'timeout' | 'close-press' | 'swipe' | 'escape-key' | 'action' | 'imperative' | 'limit'
export type ToastDismissDetails = { reason: ToastDismissReason; event?: Event; cancel: () => void }

export interface ToastActionRecord {
  label: FictNode
  altText?: string
  href?: string
  onClick?: (event: Event) => unknown
  onAction?: (event: Event, details: { source: 'keyboard' | 'pointer' }) => unknown
  onCancel?: (event: Event) => unknown
  dismiss?: boolean
}

export interface ToastOptions {
  id?: string
  title?: FictNode
  description?: FictNode
  type?: ToastVariant
  variant?: ToastVariant
  position?: ToastPosition
  priority?: 'polite' | 'assertive'
  duration?: number
  timeout?: number
  dismissible?: boolean
  action?: ToastActionRecord | FictNode
  cancel?: ToastActionRecord
  actionProps?: { children?: FictNode; onClick?: (event: Event) => unknown; 'aria-label'?: string }
  data?: unknown
  onDismiss?: (details: ToastDismissDetails) => void
  onClose?: () => void
  onRemove?: () => void
  onAutoClose?: () => void
}

export type ToastRecord = ToastOptions & { id: string }
export type ToastItem = ToastRecord & {
  type: ToastVariant
  variant: ToastVariant
  version: number
  duration: number
  priority: 'polite' | 'assertive'
}
export type ToastMessage = string | ToastOptions
type ResultMessage<T> = ToastMessage | ((value: T) => ToastMessage)

interface ToastPromiseMessages<T> {
  loading: ToastMessage
  success?: ResultMessage<T>
  error?: ResultMessage<unknown>
  finally?: () => void
}

export interface ToastManagerOptions {
  duration?: number
  timeout?: number
  limit?: number
  position?: ToastPosition
  enabled?: () => boolean
}

interface Timer {
  token?: ReturnType<typeof setTimeout>
  started: number
  remaining: number
  paused: Set<string>
}

function optionsFor(message: ToastMessage) {
  return typeof message === 'string' ? { title: message } : message
}

// The manager has no DOM or component ownership. Providers can observe the same
// instance, or own an isolated one and dispose it when leaving the tree.
export function createToastManager(options: ToastManagerOptions = {}) {
  const listeners = new Set<() => void>()
  const timers = new Map<string, Timer>()
  let rows: ToastItem[] = []
  let serial = 0
  let version = 0
  let disposed = false
  const find = (id: string) => rows.find(row => row.id === id)
  const emit = () => { for (const listener of listeners) listener() }

  function subscribe(listener: () => void) {
    if (!disposed) listeners.add(listener)
    return () => { listeners.delete(listener) }
  }

  function stop(id: string) {
    const timer = timers.get(id)
    if (timer) clearTimeout(timer.token)
    timers.delete(id)
  }

  function close(id: string, reason: ToastDismissReason = 'imperative', event?: Event): boolean {
    const item = find(id)
    if (!item || disposed) return false
    if (item.dismissible === false && ['swipe', 'close-press', 'escape-key'].includes(reason)) return false
    let cancelled = false
    item.onDismiss?.({ reason, event, cancel: () => { cancelled = true } })
    if (cancelled || find(id) !== item) return false
    stop(id)
    rows = rows.filter(row => row.id !== id)
    emit()
    if (reason === 'timeout') item.onAutoClose?.()
    item.onClose?.()
    item.onRemove?.()
    return true
  }

  function dismiss(id?: string) {
    if (id !== undefined) close(id)
    else for (const row of rows) close(row.id)
  }

  function start(id: string, timer: Timer) {
    if (timer.paused.size || disposed) return
    timer.started = Date.now()
    timer.token = setTimeout(() => {
      if (timers.get(id) !== timer) return
      timers.delete(id)
      close(id, 'timeout')
    }, timer.remaining)
  }

  function pause(id: string, reason = 'manual') {
    const timer = timers.get(id)
    if (!timer) return
    if (!timer.paused.size) {
      clearTimeout(timer.token)
      timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.started))
    }
    timer.paused.add(reason)
  }

  function resume(id: string, reason = 'manual') {
    const timer = timers.get(id)
    if (timer?.paused.delete(reason) && !timer.paused.size) start(id, timer)
  }

  function put(input: ToastOptions, existing?: ToastItem) {
    let id = input.id
    if (id === undefined) {
      do { id = 'fictcn-toast-' + ++serial } while (find(id))
    }
    if (disposed || options.enabled?.() === false) return id
    const type = input.type ?? input.variant ?? existing?.type ?? 'default'
    const pending = type === 'loading' || type === 'promise'
    const duration = input.duration ?? input.timeout ?? (existing?.type === type ? existing.duration : undefined)
      ?? (pending ? Infinity : options.duration ?? options.timeout ?? 5000)
    const priority = input.priority ?? (type === 'error' ? 'assertive' : 'polite')
    const row: ToastItem = {
      position: options.position, ...existing, ...input, id, type, variant: type, duration, priority, version: ++version,
    }
    if (input.actionProps) row.action = {
      label: input.actionProps.children, onClick: input.actionProps.onClick, altText: input.actionProps['aria-label'],
    }
    const old = timers.get(id)
    stop(id)
    rows = find(id) ? rows.map(item => item.id === id ? row : item) : [...rows, row]
    if (Number.isFinite(duration) && duration > 0) {
      const timer = { started: 0, remaining: duration, paused: old?.paused ?? new Set<string>() }
      timers.set(id, timer)
      start(id, timer)
    }
    const limit = options.limit
    if (limit && limit > 0 && rows.length > limit) close(rows[0].id, 'limit')
    emit()
    return id
  }

  const show = (message: ToastMessage, extra?: ToastOptions) => put({ ...extra, ...optionsFor(message) })
  const typed = (type: ToastVariant) => (message: ToastMessage, extra?: ToastOptions) =>
    put({ ...extra, ...optionsFor(message), type })
  function update(id: string, message: ToastMessage) {
    const previous = find(id)
    if (!previous) return false
    put({ ...optionsFor(message), id }, previous)
    return true
  }

  function promise<T>(source: Promise<T> | (() => Promise<T>), messages: ToastPromiseMessages<T>, extra?: ToastOptions) {
    const id = typed('loading')(messages.loading, extra)
    const pending = find(id)
    // A late completion must never replace a newer message under the same id.
    function settle<Value>(type: 'success' | 'error', result: ResultMessage<Value> | undefined, value: Value) {
      if (!pending || find(id) !== pending) return
      if (result === undefined) return dismiss(id)
      const message = typeof result === 'function' ? result(value) : result
      put({ ...extra, type, ...optionsFor(message), id })
    }
    const task = typeof source === 'function' ? Promise.resolve().then(source) : source
    void task.then(
      value => settle('success', messages.success, value),
      error => settle('error', messages.error, error),
    ).finally(messages.finally)
    return id
  }

  function clear() {
    for (const id of timers.keys()) stop(id)
    if (rows.length) {
      rows = []
      emit()
    }
  }
  function dispose() {
    disposed = true
    clear()
    listeners.clear()
  }

  return Object.assign(show, {
    add: show, show, message: show, update, close, dismiss, pause, resume, promise, find, clear, dispose, subscribe,
    success: typed('success'), error: typed('error'), info: typed('info'), warning: typed('warning'), loading: typed('loading'),
    toasts: (): readonly ToastItem[] => rows,
  })
}

export type ToastManager = ReturnType<typeof createToastManager>
export const createToaster = createToastManager
