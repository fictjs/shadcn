import { onDestroy } from 'fict'
import { Button } from '@/components/ui/button'
import { Toaster, createToastManager } from '@/components/ui/toast'

export default function ToastDestructiveExample() {
  const queue = createToastManager()
  onDestroy(() => queue.dispose())
  return (
    <Toaster toastManager={queue} closeButton richColors>
      <Button variant="outline" onClick={() => queue.error('Upload failed', { description: 'Choose a smaller file and try again.', priority: 'assertive' })}>Show error</Button>
    </Toaster>
  )
}
