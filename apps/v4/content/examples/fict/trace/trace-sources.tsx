import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function TraceSourcesExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine><TraceIcon>↗</TraceIcon><TraceTitle>Read 2 sources</TraceTitle></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <a class="block underline" href="https://fictjs.com" target="_blank" rel="noreferrer">Fict documentation ↗</a>
          <a class="block underline" href="https://github.com/fictjs/shadcn" target="_blank" rel="noreferrer">Fict shadcn source ↗</a>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
