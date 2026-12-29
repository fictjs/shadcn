import { onDestroy } from 'fict'
import { Button } from '@/components/ui/button'
import { Toaster, createToastManager } from '@/components/ui/toast'

export default function ToastWithActionExample() {
  const queue = createToastManager()
  onDestroy(() => queue.dispose())
  function archive() {
    queue.add({
      title: 'Project archived',
      action: { label: 'Undo', onAction: () => queue.success('Project restored') },
    })
  }
  return (
    <Toaster toastManager={queue} closeButton richColors>
      <Button variant="outline" onClick={archive}>Archive project</Button>
    </Toaster>
  )
}
