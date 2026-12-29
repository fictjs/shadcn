import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function SubagentBasicExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Dependency reviewer</TraceTitle></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace class="max-w-md">
            <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Read the manifest</TraceTitle></TraceLine>
            <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Check peer ranges</TraceTitle></TraceLine>
            <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Review the lockfile</TraceTitle></TraceLine>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
