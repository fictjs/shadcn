import { createRef, onCleanup } from 'fict'
import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogPortal, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogMedia, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

export default function ModalSlots() {
  const sheet = createRef<HTMLDivElement>()
  const hosts = createSignal('closed')
  function host(node: HTMLDivElement | null) {
    hosts(node?.getAttribute('data-slot') ?? 'closed')
  }
  const container = typeof document === 'undefined' ? null : document.createElement('section')
  if (container) {
    container.id = 'dialog-owner'
    document.body.append(container)
    onCleanup(() => container.remove())
  }
  return (
    <div class="relative overflow-hidden" id="clipped">
      <output id="host">{hosts()}</output>
      <button type="button" onClick={() => host(sheet.current)}>Read panel ref</button>
      <AlertDialog>
        <AlertDialogTrigger asChild><Button>Review changes</Button></AlertDialogTrigger>
        <AlertDialogContent ref={host} size="sm">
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
          <DialogContent ref={host}>
            <DialogTitle>Owned</DialogTitle>
            <DialogDescription>Custom container</DialogDescription>
            <Dialog>
              <DialogTrigger>Open child</DialogTrigger>
              <DialogContent>
                <DialogTitle>Child</DialogTitle>
                <DialogDescription>Default container</DialogDescription>
              </DialogContent>
            </Dialog>
            <DialogFooter showCloseButton closeLabel="Finish" />
          </DialogContent>
        </DialogPortal>
      </Dialog>
      <Sheet>
        <SheetTrigger>Show panel</SheetTrigger>
        <SheetContent portalled={false} ref={sheet}>
          <button type="button" onClick={() => host(sheet.current)}>Read open ref</button>
          <SheetHeader>
            <SheetTitle>Inline panel</SheetTitle>
            <SheetDescription>Stays inside the host</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
      <Dialog>
        <DialogTrigger>Custom dialog</DialogTrigger>
        <DialogContent asChild ref={host}>
          <section data-owner="editor">
            <DialogTitle>Editor</DialogTitle>
            <DialogDescription>Mounted on a section</DialogDescription>
          </section>
        </DialogContent>
      </Dialog>
      <Sheet>
        <SheetTrigger>Custom sheet</SheetTrigger>
        <SheetContent asChild ref={host}>
          <aside data-owner="panel">
            <SheetTitle>Panel</SheetTitle>
            <SheetDescription>Mounted on an aside</SheetDescription>
          </aside>
        </SheetContent>
      </Sheet>
      <AlertDialog>
        <AlertDialogTrigger>Custom alert</AlertDialogTrigger>
        <AlertDialogContent asChild ref={host}>
          <section data-owner="confirm">
            <AlertDialogTitle>Confirm discard</AlertDialogTitle>
            <AlertDialogDescription>Changes are permanent</AlertDialogDescription>
            <AlertDialogAction>Discard</AlertDialogAction>
            <AlertDialogCancel>Stay</AlertDialogCancel>
          </section>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog>
        <AlertDialogTrigger>Choose focus</AlertDialogTrigger>
        <AlertDialogContent onOpenAutoFocus={event => {
          event.preventDefault()
          const content = event.currentTarget as HTMLElement
          content.querySelector('input')?.focus()
        }}>
          <AlertDialogTitle>Verify</AlertDialogTitle>
          <AlertDialogDescription>Enter the project name</AlertDialogDescription>
          <input aria-label="Project name" />
          <AlertDialogCancel>Keep project</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
