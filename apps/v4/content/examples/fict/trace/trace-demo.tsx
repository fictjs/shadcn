import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function TraceDemo() {
  return (
    <Trace class="max-w-sm">
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Read three files</TraceTitle><TraceDescription>1.4s</TraceDescription></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>README.md, index.ts and package.json</TraceCollapsibleContent>
      </TraceCollapsible>
      <TraceLine status="running"><TraceIcon>◌</TraceIcon><TraceTitle>Checking exports</TraceTitle></TraceLine>
      <TraceLine status="pending"><TraceTitle>Write report</TraceTitle></TraceLine>
    </Trace>
  )
}
