import { onDestroy } from 'fict'
import { Button } from '@/components/ui/button'
import { Toaster, createToastManager } from '@/components/ui/toast'

export default function ToastTypesExample() {
  const queue = createToastManager()
  onDestroy(() => queue.dispose())
  return (
    <Toaster toastManager={queue} closeButton richColors>
      <div class="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => queue('Draft saved')}>Default</Button>
        <Button variant="outline" onClick={() => queue.success('Email sent')}>Success</Button>
        <Button variant="outline" onClick={() => queue.info('An update is available')}>Info</Button>
        <Button variant="outline" onClick={() => queue.warning('Low disk space')}>Warning</Button>
        <Button variant="outline" onClick={() => queue.error('Payment failed')}>Error</Button>
      </div>
    </Toaster>
  )
}
