import { Spinner } from '@/components/ui/spinner'
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function PlanBasicExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Update theme · 2 of 4</TraceTitle></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace class="max-w-md">
            <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Read the current theme</TraceTitle></TraceLine>
            <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Update the palette</TraceTitle></TraceLine>
            <TraceLine status="running"><TraceIcon><Spinner /></TraceIcon><TraceTitle>Verify contrast</TraceTitle></TraceLine>
            <TraceLine status="pending"><TraceIcon>○</TraceIcon><TraceTitle>Build the docs</TraceTitle></TraceLine>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
