import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'
import { Circle, CircleAlertIcon, CircleCheckIcon, LoaderCircleIcon } from '@/lib/example-icons'

export default function TraceStatusExample() {
  return (
    <Trace class="max-w-md">
      <TraceLine>
        <TraceIcon>
          <CircleCheckIcon />
        </TraceIcon>
        <TraceTitle>Installed dependencies</TraceTitle>
      </TraceLine>
      <TraceLine status="running">
        <TraceIcon>
          <LoaderCircleIcon class="motion-safe:animate-spin" />
        </TraceIcon>
        <TraceTitle>Checking types</TraceTitle>
      </TraceLine>
      <TraceLine status="pending">
        <TraceIcon>
          <Circle />
        </TraceIcon>
        <TraceTitle>Browser tests</TraceTitle>
      </TraceLine>
      <TraceLine status="error">
        <TraceIcon>
          <CircleAlertIcon />
        </TraceIcon>
        <TraceTitle>Publish failed</TraceTitle>
      </TraceLine>
    </Trace>
  )
}
