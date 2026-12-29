import { Button } from '@/components/ui/button'
import { Toaster, toast } from '@/components/ui/sonner'

export default function SonnerToasterExample() {
  return (
    <Toaster position="top-center" richColors>
      <Button variant="outline" onClick={() => toast.success('Event created', {
        description: 'Monday at 9:00 AM',
        action: { label: 'Undo', onClick: () => toast.info('Event removed') },
      })}>Create event</Button>
    </Toaster>
  )
}
