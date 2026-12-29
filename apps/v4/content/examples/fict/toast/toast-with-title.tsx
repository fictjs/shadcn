import { onDestroy } from 'fict'
import { Button } from '@/components/ui/button'
import { Toaster, createToastManager } from '@/components/ui/toast'

export default function ToastWithTitleExample() {
  const queue = createToastManager()
  onDestroy(() => queue.dispose())
  return (
    <Toaster toastManager={queue} closeButton richColors>
      <Button variant="outline" onClick={() => queue.add({ title: 'Event scheduled', description: 'Friday at 10 AM' })}>Show event</Button>
    </Toaster>
  )
}
