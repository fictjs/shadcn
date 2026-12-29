import { createSignal } from 'fict/advanced'
import {
  Toast, ToastAction, ToastClose, ToastContent, ToastDescription, ToastRegion, ToastTitle,
  Toaster, createToastManager, toast, useToastManager, type ToastItem,
} from '@/components/ui/toast'

function Actions() {
  const api = useToastManager()
  const attempts = createSignal(0)
  function notify() {
    api.add({
      id: 'draft', title: 'Saved', action: {
        label: 'Retry',
        async onAction() {
          attempts(attempts() + 1)
          if (attempts() === 1) throw new Error('Retry')
        },
      },
    })
  }
  return (
    <div>
      <button onClick={notify}>Notify</button>
      <button onClick={() => api.update('draft', { title: 'Updated', type: 'error' })}>Update</button>
      <button onClick={() => toast.promise(Promise.resolve(8), { loading: 'Starting', success: n => n + ' records' })}>Upload</button>
      <output id="count">{api.toasts.length}</output>
      <output id="attempts">{attempts()}</output>
    </div>
  )
}

function renderItem(item: ToastItem) {
  return (
    <Toast data-example={item.id}>
      <ToastContent><ToastTitle /><ToastDescription /></ToastContent>
      <ToastAction />
      <ToastClose />
    </Toast>
  )
}

export default function ToastFixture() {
  const queue = createToastManager({ duration: 0 })
  return (
    <div id="queue-fixture" class="pt-48">
      <Toaster position="top-left" duration={0}><Actions /></Toaster>
      <button onClick={() => queue.info('Local', {
        id: 'notice', description: 'In a separate queue', actionProps: { children: 'Undo', onClick: () => queue.close('notice') },
      })}>Local toast</button>
      <ToastRegion label="Files" toaster={queue}>{renderItem}</ToastRegion>
    </div>
  )
}
