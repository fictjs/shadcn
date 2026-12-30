import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogContent, AlertDialogTrigger, AlertDialogHeader, AlertDialogTitle, AlertDialogCancel } from '@/components/ui/alert-dialog'
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip'

export default function OverlayDirection() {
  return (
    <div style={{ margin: '150px auto', width: '340px' }}>
      <Dialog dir="rtl">
        <DialogTrigger>Write</DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>Draft</DialogTitle></DialogHeader>
          <Popover placement="start">
            <PopoverTrigger>Tools</PopoverTrigger>
            <PopoverContent avoidCollisions={false}>Settings</PopoverContent>
          </Popover>
        </DialogContent>
      </Dialog>
      <Sheet dir="rtl">
        <SheetTrigger>Files</SheetTrigger>
        <SheetContent side="left"><SheetHeader><SheetTitle>Files</SheetTitle></SheetHeader></SheetContent>
      </Sheet>
      <AlertDialog dir="rtl">
        <AlertDialogTrigger>Check</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete?</AlertDialogTitle></AlertDialogHeader>
          <AlertDialogCancel>No</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
      <Popover dir="rtl" placement="start">
        <PopoverTrigger>Override</PopoverTrigger>
        <PopoverContent dir="ltr" avoidCollisions={false}>Changed</PopoverContent>
      </Popover>
      <TooltipProvider delayDuration={0}>
        <Tooltip dir="rtl" placement="start">
          <TooltipTrigger>Hint</TooltipTrigger>
          <TooltipContent avoidCollisions={false}>Help</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <HoverCard dir="rtl" placement="end" openDelay={0} closeDelay={0}>
        <HoverCardTrigger render={<button />}>Profile</HoverCardTrigger>
        <HoverCardContent avoidCollisions={false}>Contact</HoverCardContent>
      </HoverCard>
    </div>
  )
}
