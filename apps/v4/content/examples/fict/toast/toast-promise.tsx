import { onDestroy } from 'fict'
import { Button } from '@/components/ui/button'
import { Toaster, createToastManager } from '@/components/ui/toast'

export default function ToastPromiseExample() {
  const queue = createToastManager()
  onDestroy(() => queue.dispose())
  function upload() {
    const files = new Promise<number>(resolve => setTimeout(() => resolve(3), 500))
    queue.promise(files, {
      loading: 'Uploading files…',
      success: total => total + ' files uploaded',
      error: 'Upload failed',
    })
  }
  return (
    <Toaster toastManager={queue} closeButton richColors>
      <Button variant="outline" onClick={upload}>Upload files</Button>
    </Toaster>
  )
}
