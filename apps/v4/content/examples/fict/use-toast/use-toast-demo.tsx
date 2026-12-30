import { useToast } from '@/lib/hooks/use-toast'
import { Toaster } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'

export default function UseToastDemoExample() {
  const notices = useToast()
  return (
    <div class="flex flex-wrap items-center gap-3">
      <Toaster />
      <Button onClick={() => notices.toast({ title: 'Changes saved', description: 'Your draft is up to date.' })}>Save draft</Button>
      <Button variant="outline" disabled={!notices.toasts.length} onClick={() => notices.dismiss()}>Dismiss all</Button>
      <output class="text-sm text-muted-foreground">{notices.toasts.length} active</output>
    </div>
  )
}
