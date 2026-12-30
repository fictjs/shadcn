import { createSignal } from 'fict/advanced'
import { AlertDialog, AlertDialogContent, AlertDialogTrigger, AlertDialogTitle, AlertDialogCancel } from '@/components/ui/alert-dialog'
import { Dialog, DialogClose, DialogTrigger, DialogContent, DialogPortal, DialogTitle } from '@/components/ui/dialog'
import { Sheet, SheetClose, SheetTrigger, SheetContent, SheetPortal, SheetTitle } from '@/components/ui/sheet'

export default function DialogOptions() {
  const show = createSignal(false)
  const side = createSignal<'left' | 'top'>('left')
  return (
    <div>
      <Dialog showCloseButton={show()} closeLabel="Finish" className="editor">
        <DialogTrigger>Start</DialogTrigger>
        <DialogPortal>
          <DialogContent class="draft">
            <DialogTitle>Edit file</DialogTitle>
            <button onClick={() => show(true)}>Reveal</button>
            <DialogClose variant="outline" size="sm" className="back">Back</DialogClose>
          </DialogContent>
        </DialogPortal>
      </Dialog>
      <AlertDialog size="sm" class="confirm">
        <AlertDialogTrigger>Discard</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Discard file?</AlertDialogTitle>
          <AlertDialogCancel>Keep</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
      <Sheet side={side()} showCloseButton={false} className="settings">
        <SheetTrigger>Dock</SheetTrigger>
        <SheetContent>
          <SheetTitle>Settings</SheetTitle>
          <button onClick={() => side('top')}>Move</button>
          <SheetClose variant="secondary" render={<button />}>Done</SheetClose>
        </SheetContent>
      </Sheet>
      <Sheet side="bottom" showCloseButton={false}>
        <SheetTrigger>Override</SheetTrigger>
        <SheetPortal>
          <SheetContent side="right" showCloseButton closeLabel="End">
            <SheetTitle>Review</SheetTitle>
          </SheetContent>
        </SheetPortal>
      </Sheet>
    </div>
  )
}
