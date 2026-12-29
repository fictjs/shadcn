import { Spinner } from '@/components/ui/spinner'
import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function TraceStatusExample() {
  return (
    <Trace class="max-w-md">
      <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Installed dependencies</TraceTitle></TraceLine>
      <TraceLine status="running"><TraceIcon><Spinner /></TraceIcon><TraceTitle>Checking types</TraceTitle></TraceLine>
      <TraceLine status="pending"><TraceIcon>○</TraceIcon><TraceTitle>Browser tests</TraceTitle></TraceLine>
      <TraceLine status="error"><TraceIcon>!</TraceIcon><TraceTitle>Publish failed</TraceTitle></TraceLine>
    </Trace>
  )
}
