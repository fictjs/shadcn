import { createSignal } from 'fict/advanced'
import { reducer, useToast, toast } from '@/lib/hooks/use-toast'
import { ToastAction, type ToastActionElement } from '@/components/ui/toast'
import { Toaster } from '@/components/ui/toaster'

export default function LegacyToastFixture() {
  const row = { id: '1', title: 'Original', open: true }
  const added = reducer({ toasts: [] }, { type: 'ADD_TOAST', toast: row })
  const changed = reducer(added, { type: 'UPDATE_TOAST', toast: { id: '1', title: 'Updated' } })
  const dismissed = reducer(changed, { type: 'DISMISS_TOAST', toastId: '1' })
  const removed = reducer(dismissed, { type: 'REMOVE_TOAST' })
  if (!row.open || changed.toasts[0].title !== 'Updated' || dismissed.toasts[0].open || removed.toasts.length) {
    throw new Error('Unexpected legacy toast state')
  }
  const model = useToast()
  const handle = createSignal<ReturnType<typeof toast> | undefined>(undefined)
  const restored = createSignal(false)
  const undo = () => {
    const action: ToastActionElement = <ToastAction altText="Restore file" onClick={() => restored(true)}>Undo</ToastAction>
    model.toast({ title: 'Removed', action })
  }
  return (
    <div>
      <Toaster duration={0} />
      <button onClick={() => handle(model.toast({ title: 'Before' }))}>Show</button>
      <button onClick={() => handle()?.update({ title: 'After', variant: 'destructive' })}>Edit</button>
      <button onClick={() => handle()?.dismiss()}>Clear</button>
      <button onClick={undo}>Remove file</button>
      <span>{restored() ? 'File restored' : ''}</span>
      <output>{model.toasts.length}</output>
    </div>
  )
}
