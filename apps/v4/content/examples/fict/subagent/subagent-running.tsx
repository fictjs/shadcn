import { Spinner } from '@/components/ui/spinner'
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function SubagentRunningExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Dependency reviewer</TraceTitle></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace class="max-w-md">
            <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Read the manifest</TraceTitle></TraceLine>
            <TraceLine status="running"><TraceIcon><Spinner /></TraceIcon><TraceTitle>Check peer ranges</TraceTitle></TraceLine>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
