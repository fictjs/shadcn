import { onCleanup } from 'fict'
import { Dialog, DialogContent, DialogDescription, DialogPortal, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogMedia, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

export default function ModalSlots() {
  const container = typeof document === 'undefined' ? null : document.createElement('section')
  if (container) {
    container.id = 'dialog-owner'
    document.body.append(container)
    onCleanup(() => container.remove())
  }
  return (
    <div class="relative overflow-hidden" id="clipped">
      <AlertDialog>
        <AlertDialogTrigger>Review changes</AlertDialogTrigger>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia>!</AlertDialogMedia>
            <AlertDialogTitle>Apply changes?</AlertDialogTitle>
            <AlertDialogDescription>Review your settings.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="ghost" size="sm">Keep editing</AlertDialogCancel>
            <AlertDialogAction variant="secondary" size="lg">Confirm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Dialog>
        <DialogTrigger>Open in owner</DialogTrigger>
        <DialogPortal container={container}>
          <DialogContent>
            <DialogTitle>Owned</DialogTitle>
            <DialogDescription>Custom container</DialogDescription>
            <Dialog>
              <DialogTrigger>Open child</DialogTrigger>
              <DialogContent>
                <DialogTitle>Child</DialogTitle>
                <DialogDescription>Default container</DialogDescription>
              </DialogContent>
            </Dialog>
          </DialogContent>
        </DialogPortal>
      </Dialog>
      <Sheet>
        <SheetTrigger>Show panel</SheetTrigger>
        <SheetContent portalled={false}>
          <SheetHeader>
            <SheetTitle>Inline panel</SheetTitle>
            <SheetDescription>Stays inside the host</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    </div>
  )
}
