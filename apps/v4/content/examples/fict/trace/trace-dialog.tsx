import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'
import { ArrowUpRightIcon, ChevronRightIcon, GlobeIcon } from '@/lib/example-icons'

export default function TraceDialogExample() {
  return (
    <Trace class="max-w-md">
      <Dialog>
        <DialogTrigger asChild>
          <button type="button" class="w-fit text-start hover:underline">
            <TraceLine>
              <TraceIcon>
                <GlobeIcon />
              </TraceIcon>
              <TraceTitle>Looked up project documentation</TraceTitle>
              <TraceIcon>
                <ChevronRightIcon class="rtl:-scale-x-100" />
              </TraceIcon>
            </TraceLine>
          </button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sources</DialogTitle>
            <DialogDescription>Two pages were referenced.</DialogDescription>
          </DialogHeader>
          <div class="grid gap-2 px-4 text-sm">
            <a class="block underline" href="https://fictjs.com" target="_blank" rel="noreferrer">
              <TraceLine>
                <TraceIcon>
                  <GlobeIcon />
                </TraceIcon>
                <TraceTitle>Fict documentation</TraceTitle>
                <TraceIcon>
                  <ArrowUpRightIcon />
                </TraceIcon>
                <span class="sr-only"> (opens in a new tab)</span>
              </TraceLine>
            </a>
            <a class="block underline" href="https://github.com/fictjs/shadcn" target="_blank" rel="noreferrer">
              <TraceLine>
                <TraceIcon>
                  <GlobeIcon />
                </TraceIcon>
                <TraceTitle>Fict shadcn source</TraceTitle>
                <TraceIcon>
                  <ArrowUpRightIcon />
                </TraceIcon>
                <span class="sr-only"> (opens in a new tab)</span>
              </TraceLine>
            </a>
          </div>
        </DialogContent>
      </Dialog>
    </Trace>
  )
}
