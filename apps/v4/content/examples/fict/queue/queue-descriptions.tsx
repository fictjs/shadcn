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
import { Circle, CircleCheckIcon, ListChecksIcon, ListTodoIcon } from '@/lib/example-icons'

export default function QueueDescriptionsExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <ListTodoIcon />
            </TraceIcon>
            <TraceTitle>2 to do</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          <Trace class="max-w-md">
            <TraceLine status="pending">
              <TraceIcon>
                <Circle />
              </TraceIcon>
              <TraceTitle>Update the registry</TraceTitle>
              <TraceDescription>CLI</TraceDescription>
            </TraceLine>
            <TraceLine status="pending">
              <TraceIcon>
                <Circle />
              </TraceIcon>
              <TraceTitle>Publish a preview</TraceTitle>
              <TraceDescription>Website</TraceDescription>
            </TraceLine>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <ListChecksIcon />
            </TraceIcon>
            <TraceTitle>2 completed</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          <Trace class="max-w-md">
            <TraceLine>
              <TraceIcon>
                <CircleCheckIcon />
              </TraceIcon>
              <TraceTitle>Correct the focus ring</TraceTitle>
              <TraceDescription>Controls</TraceDescription>
            </TraceLine>
            <TraceLine>
              <TraceIcon>
                <CircleCheckIcon />
              </TraceIcon>
              <TraceTitle>Add keyboard tests</TraceTitle>
              <TraceDescription>Tests</TraceDescription>
            </TraceLine>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
