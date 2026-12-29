import { onDestroy } from 'fict'
import { Button } from '@/components/ui/button'
import { Toaster, createToastManager } from '@/components/ui/toast'

export default function ToastSimpleExample() {
  const queue = createToastManager()
  onDestroy(() => queue.dispose())
  return (
    <Toaster toastManager={queue} closeButton richColors>
      <Button variant="outline" onClick={() => queue('Your changes have been saved.')}>Show notification</Button>
    </Toaster>
  )
}
