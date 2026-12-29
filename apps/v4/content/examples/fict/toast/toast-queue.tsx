import { Button } from '@/components/ui/button'
import { Toaster, toast } from '@/components/ui/toast'

export default function ToastQueueExample() {
  function save() {
    toast.promise(Promise.resolve({ count: 3 }), {
      loading: 'Saving files…',
      success: result => ({
        title: result.count + ' files saved',
        action: { label: 'Undo', onClick: () => toast.info('Changes reverted') },
      }),
      error: 'Save failed',
    })
  }

  return (
    <Toaster position="bottom-right">
      <Button variant="outline" onClick={save}>Save files</Button>
    </Toaster>
  )
}
