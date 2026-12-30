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
import { CheckIcon, CircleDashedIcon, FlaskConicalIcon, XIcon } from '@/lib/example-icons'

export default function TestResultsBasicExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <FlaskConicalIcon />
            </TraceIcon>
            <TraceTitle>Menu tests</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace class="max-w-md">
            <TraceLine>
              <TraceIcon>
                <CheckIcon />
              </TraceIcon>
              <TraceTitle>Opens with Enter</TraceTitle>
              <TraceDescription>passed</TraceDescription>
            </TraceLine>
            <TraceLine status="error">
              <TraceIcon>
                <XIcon />
              </TraceIcon>
              <TraceTitle>Returns focus</TraceTitle>
              <TraceDescription>failed</TraceDescription>
            </TraceLine>
            <TraceLine status="pending">
              <TraceIcon>
                <CircleDashedIcon />
              </TraceIcon>
              <TraceTitle>Renders on touch</TraceTitle>
              <TraceDescription>skipped</TraceDescription>
            </TraceLine>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
