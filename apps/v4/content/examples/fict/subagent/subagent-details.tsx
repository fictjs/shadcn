import { Badge } from '@/components/ui/badge'
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function SubagentDetailsExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine><TraceIcon>◇</TraceIcon><TraceTitle>Dependency reviewer</TraceTitle><TraceDescription><Badge variant="outline">3 checks</Badge></TraceDescription></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace class="max-w-md">
            <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Read the manifest</TraceTitle><TraceDescription>package.json</TraceDescription></TraceLine>
            <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Check peer ranges</TraceTitle><TraceDescription>^1.2.0</TraceDescription></TraceLine>
            <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Review the lockfile</TraceTitle><TraceDescription>1.2.9</TraceDescription></TraceLine>
          </Trace>
          <p>The lockfile includes a newer peer.</p>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
