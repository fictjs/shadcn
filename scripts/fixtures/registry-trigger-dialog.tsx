import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
import { AlertDialog, AlertDialogTitle, AlertDialogTrigger, AlertDialogCancel } from '@/components/ui/alert-dialog'
import { Dialog, DialogTrigger, DialogTitle, DialogClose } from '@/components/ui/dialog'
import { Sheet, SheetTrigger, SheetTitle, SheetClose } from '@/components/ui/sheet'

export default function TriggerDialog() {
  const opened = createSignal(false)
  const accepted = createSignal(false)
  const changes = createSignal(0)
  const saved = createSignal('')
  return (
    <main>
      <button onClick={() => accepted(true)}>Allow</button>
      <button onClick={() => opened(true)}>External</button>
      <DialogTrigger isOpen={opened()} onOpenChange={next => {
        changes(changes() + 1)
        if (accepted()) opened(next)
      }}>
        <Button variant="outline">Edit {changes()}</Button>
        <Dialog showCloseButton={false} className={opened() ? "editor" : "hidden-editor"}>
          <DialogTitle>Settings</DialogTitle>
          <span>Requested {changes()}</span>
          <DialogClose variant="outline">Close editor</DialogClose>
        </Dialog>
      </DialogTrigger>
      <DialogTrigger>
        <form onSubmit={event => {
          event.preventDefault()
          saved(String(new globalThis.FormData(event.currentTarget).get('name')))
        }}>
          <Button>Edit name</Button>
          <Dialog>
            <DialogTitle>Profile</DialogTitle>
            <input aria-label="Name" name="name" />
            <Button type="submit">Save</Button>
          </Dialog>
        </form>
      </DialogTrigger>
      <SheetTrigger>
        <Button>Files</Button>
        <Sheet side="left" dir="rtl">
          <SheetTitle>Uploads</SheetTitle>
          <SheetClose variant="outline">Dismiss</SheetClose>
        </Sheet>
      </SheetTrigger>
      <AlertDialogTrigger>
        <Button>Delete</Button>
        <AlertDialog size="sm">
          <AlertDialogTitle>Delete file?</AlertDialogTitle>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialog>
      </AlertDialogTrigger>
      <output>{changes()} / {saved()}</output>
    </main>
  )
}
