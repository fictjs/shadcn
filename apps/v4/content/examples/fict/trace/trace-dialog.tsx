import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function TraceDialogExample() {
  return (
    <Trace class="max-w-md">
      <Dialog>
        <DialogTrigger asChild>
          <button type="button" class="w-fit text-start hover:underline">
            <TraceLine><TraceIcon>↗</TraceIcon><TraceTitle>Looked up project documentation</TraceTitle></TraceLine>
          </button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sources</DialogTitle>
            <DialogDescription>Two pages were referenced.</DialogDescription>
          </DialogHeader>
          <div class="grid gap-2 px-4 text-sm">
            <a class="block underline" href="https://fictjs.com" target="_blank" rel="noreferrer">Fict documentation ↗</a>
            <a class="block underline" href="https://github.com/fictjs/shadcn" target="_blank" rel="noreferrer">Fict shadcn source ↗</a>
          </div>
        </DialogContent>
      </Dialog>
    </Trace>
  )
}
