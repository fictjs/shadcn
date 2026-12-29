import { Spinner } from '@/components/ui/spinner'
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function PlanDescriptionExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Launch checklist</TraceTitle></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace class="max-w-md">
            <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Generate the registry</TraceTitle><TraceDescription>280 items</TraceDescription></TraceLine>
            <TraceLine status="running"><TraceIcon><Spinner /></TraceIcon><TraceTitle>Compile examples</TraceTitle><TraceDescription>In progress</TraceDescription></TraceLine>
            <TraceLine status="pending"><TraceIcon>○</TraceIcon><TraceTitle>Publish preview</TraceTitle><TraceDescription>After review</TraceDescription></TraceLine>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
