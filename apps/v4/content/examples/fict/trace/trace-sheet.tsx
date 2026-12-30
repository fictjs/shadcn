import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'
import { ChevronRightIcon, FolderSearchIcon } from '@/lib/example-icons'

export default function TraceSheetExample() {
  return (
    <Trace class="max-w-md">
      <Sheet>
        <SheetTrigger asChild>
          <button type="button" class="w-fit text-start hover:underline">
            <TraceLine>
              <TraceIcon>
                <FolderSearchIcon />
              </TraceIcon>
              <TraceTitle>Searched 4 files</TraceTitle>
              <TraceIcon>
                <ChevronRightIcon class="rtl:-scale-x-100" />
              </TraceIcon>
            </TraceLine>
          </button>
        </SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Search results</SheetTitle>
            <SheetDescription>Files importing the Button component.</SheetDescription>
          </SheetHeader>
          <div class="grid gap-2 px-4 text-sm">
            <code>src/app.tsx</code>
            <code>src/components/toolbar.tsx</code>
            <code>src/routes/login.tsx</code>
            <code>src/components/search.tsx</code>
          </div>
        </SheetContent>
      </Sheet>
    </Trace>
  )
}
