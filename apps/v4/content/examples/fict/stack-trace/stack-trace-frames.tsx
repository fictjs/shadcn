import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function StackTraceFramesExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine status="error"><TraceIcon>!</TraceIcon><TraceTitle>RangeError: Invalid time value</TraceTitle><TraceDescription>3 frames</TraceDescription></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace class="max-w-md">
            <TraceLine><TraceIcon>↳</TraceIcon><TraceTitle>Date.toISOString (native)</TraceTitle></TraceLine>
            <TraceLine><TraceIcon>↳</TraceIcon><TraceTitle>formatDate (src/dates.ts:8:17)</TraceTitle></TraceLine>
            <TraceLine><TraceIcon>↳</TraceIcon><TraceTitle>renderRow (src/table.tsx:21:9)</TraceTitle></TraceLine>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
