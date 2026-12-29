import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function TaskBasicExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Located the settings panel</TraceTitle></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace class="max-w-md">
            <TraceLine><TraceIcon>⌕</TraceIcon><TraceTitle>Searched for the panel</TraceTitle></TraceLine>
            <a class="hover:underline" href="https://github.com/fictjs/shadcn" target="_blank" rel="noreferrer"><TraceLine><TraceIcon>↗</TraceIcon><TraceTitle>Reviewed the repository</TraceTitle></TraceLine></a>
            <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Found 3 imports</TraceTitle></TraceLine>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
