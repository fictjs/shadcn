import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function TestResultsBasicExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Menu tests</TraceTitle></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace class="max-w-md">
            <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Opens with Enter</TraceTitle><TraceDescription>passed</TraceDescription></TraceLine>
            <TraceLine status="error"><TraceIcon>!</TraceIcon><TraceTitle>Returns focus</TraceTitle><TraceDescription>failed</TraceDescription></TraceLine>
            <TraceLine status="pending"><TraceIcon>○</TraceIcon><TraceTitle>Renders on touch</TraceTitle><TraceDescription>skipped</TraceDescription></TraceLine>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
