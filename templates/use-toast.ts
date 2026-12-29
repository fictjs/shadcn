import { onDestroy, onMount } from 'fict'
import { createSignal } from 'fict/advanced'
import { toast as queue, type ToastOptions } from '@/components/ui/toast'

type LegacyToast = Omit<ToastOptions, 'variant'> & {
  variant?: ToastOptions['variant'] | 'destructive'
}

function normalize(options: LegacyToast): ToastOptions {
  const { variant, ...rest } = options
  return variant === undefined ? rest : { ...rest, variant: variant === 'destructive' ? 'error' : variant }
}

/** Legacy object handles backed by the exact same queue as the Toaster. */
export function toast(input: LegacyToast) {
  const id = queue.add(normalize(input))
  return {
    id,
    dismiss: () => queue.dismiss(id),
    update: (options: LegacyToast) => queue.update(id, normalize(options)),
  }
}

export function useToast() {
  const rows = createSignal(queue.toasts())
  let detach: (() => void) | undefined
  onMount(() => {
    detach = queue.subscribe(() => rows(queue.toasts()))
    rows(queue.toasts())
  })
  onDestroy(() => detach?.())
  return {
    toast,
    dismiss: queue.dismiss,
    get toasts() { return rows() },
  }
}

type LegacyRecord = LegacyToast & { id: string; open?: boolean }
type State = { toasts: LegacyRecord[] }
type Action =
  | { type: 'ADD_TOAST'; toast: LegacyRecord }
  | { type: 'UPDATE_TOAST'; toast: Partial<LegacyRecord> }
  | { type: 'DISMISS_TOAST' | 'REMOVE_TOAST'; toastId?: string }

/** Pure state transitions for callers maintaining the one-at-a-time legacy view. */
export function reducer(state: State, action: Action): State {
  if (action.type === 'ADD_TOAST') return { toasts: [action.toast] }
  if (action.type === 'UPDATE_TOAST') {
    return { toasts: state.toasts.map(row => row.id === action.toast.id ? { ...row, ...action.toast } : row) }
  }
  const matches = (row: LegacyRecord) => action.toastId === undefined || action.toastId === row.id
  if (action.type === 'REMOVE_TOAST') return { toasts: state.toasts.filter(row => !matches(row)) }
  return { toasts: state.toasts.map(row => matches(row) ? { ...row, open: false } : row) }
}
