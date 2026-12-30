import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'
import { ArrowUpRightIcon, ChevronRightIcon, FileTextIcon, GlobeIcon } from '@/lib/example-icons'

export default function TraceLinkExample() {
  return (
    <Trace class="max-w-md">
      <a href="https://github.com/fictjs/shadcn" target="_blank" rel="noreferrer" class="hover:underline">
        <TraceLine>
          <TraceIcon>
            <FileTextIcon />
          </TraceIcon>
          <TraceTitle>Reviewed the component registry</TraceTitle>
          <TraceIcon>
            <ChevronRightIcon class="rtl:-scale-x-100" />
          </TraceIcon>
        </TraceLine>
      </a>
      <a href="https://fictjs.com" target="_blank" rel="noreferrer" class="hover:underline">
        <TraceLine>
          <TraceIcon>
            <GlobeIcon />
          </TraceIcon>
          <TraceTitle>Read the Fict documentation</TraceTitle>
          <TraceIcon>
            <ArrowUpRightIcon />
          </TraceIcon>
          <span class="sr-only"> (opens in a new tab)</span>
        </TraceLine>
      </a>
    </Trace>
  )
}
