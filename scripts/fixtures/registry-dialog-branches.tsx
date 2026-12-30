import { createSignal } from 'fict/advanced'
import { AlertDialog, AlertDialogContent, AlertDialogCancel, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectValue, SelectTrigger } from '@/components/ui/select'
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { HoverCard, HoverCardTrigger, HoverCardContent } from '@/components/ui/hover-card'

function Choices() {
  return (
    <Select>
      <SelectTrigger aria-label="Size"><SelectValue placeholder="Choose" /></SelectTrigger>
      <SelectContent><SelectItem value="large">Large</SelectItem></SelectContent>
    </Select>
  )
}

export default function DialogBranches() {
  const outside = createSignal(0)
  function report() { outside(outside() + 1) }
  return (
    <div style={{ padding: '120px' }}>
      <Dialog modal={false}>
        <DialogTrigger>Draft</DialogTrigger>
        <DialogContent onInteractOutside={report}>
          <DialogTitle>Editor</DialogTitle>
          <Choices />
        </DialogContent>
      </Dialog>
      <Popover>
        <PopoverTrigger>Panels</PopoverTrigger>
        <PopoverContent onInteractOutside={report}>
          <Sheet>
            <SheetTrigger>Sidebar</SheetTrigger>
            <SheetContent onInteractOutside={report}>
              <SheetTitle>Preferences</SheetTitle>
              <Choices />
            </SheetContent>
          </Sheet>
          <Dialog>
            <DialogTrigger>Details</DialogTrigger>
            <DialogContent onInteractOutside={report}>
              <DialogTitle>Details</DialogTitle>
              <Choices />
            </DialogContent>
          </Dialog>
          <AlertDialog>
            <AlertDialogTrigger>Confirm</AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>Discard draft?</AlertDialogTitle>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
            </AlertDialogContent>
          </AlertDialog>
          <HoverCard openDelay={0}>
            <HoverCardTrigger render={<button />}>Profile</HoverCardTrigger>
            <HoverCardContent><button>Follow</button></HoverCardContent>
          </HoverCard>
        </PopoverContent>
      </Popover>
      <output>{outside()}</output>
    </div>
  )
}
