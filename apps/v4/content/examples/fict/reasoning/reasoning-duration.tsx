import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import { CircleCheckIcon } from '@/lib/component-icons'

export default function ReasoningDurationExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <CircleCheckIcon />
            </TraceIcon>
            <TraceTitle>Timing summary</TraceTitle>
            <TraceDescription>1.7s</TraceDescription>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <p>The build finished in 18 seconds. Uploading the preview assets took 92 seconds.</p>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
