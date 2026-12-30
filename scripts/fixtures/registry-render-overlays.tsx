import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger, AlertDialogCancel } from '@/components/ui/alert-dialog'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger, DrawerClose } from '@/components/ui/drawer'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet'
import { Popover, PopoverContent, PopoverTrigger, PopoverClose } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'

export default function OverlayTargets() {
  const count = createSignal(0)
  return (
    <div class="flex flex-wrap gap-4 p-4">
      <Dialog>
        <DialogTrigger render={<Button onClick={() => count(count() + 1)} />}>Open dialog</DialogTrigger>
        <DialogContent>
          <DialogTitle>Example</DialogTitle>
          <DialogDescription>Dialog description</DialogDescription>
          <DialogClose render={<Button variant="outline" />}>Done {count()}</DialogClose>
        </DialogContent>
      </Dialog>
      <AlertDialog>
        <AlertDialogTrigger render={<Button>Open alert</Button>} />
        <AlertDialogContent>
          <AlertDialogTitle>Confirm</AlertDialogTitle>
          <AlertDialogDescription>Confirm this action</AlertDialogDescription>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
      <Sheet>
        <SheetTrigger render={<Button />}>Open sheet</SheetTrigger>
        <SheetContent>
          <SheetTitle>Panel</SheetTitle>
          <SheetDescription>Panel description</SheetDescription>
          <SheetClose render={<Button />}>Dismiss sheet</SheetClose>
        </SheetContent>
      </Sheet>
      <Drawer>
        <DrawerTrigger render={<Button />}>Open drawer</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>Drawer</DrawerTitle>
          <DrawerDescription>Drawer description</DrawerDescription>
          <DrawerClose render={<Button />}>Dismiss drawer</DrawerClose>
        </DrawerContent>
      </Drawer>
      <Popover>
        <PopoverTrigger render={<span />} nativeButton={false}>Open popover</PopoverTrigger>
        <PopoverContent><PopoverClose render={<Button />}>Dismiss popover</PopoverClose></PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<span />} nativeButton={false} disabled>Locked</PopoverTrigger>
        <PopoverContent>Unavailable</PopoverContent>
      </Popover>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger render={<Button />}>About</TooltipTrigger>
          <TooltipContent>Additional details</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  )
}
