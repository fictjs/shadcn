import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'
import { GitBranchIcon } from '@/lib/example-icons'

export default function TraceStaticExample() {
  return (
    <Trace class="max-w-md">
      <TraceLine>
        <TraceIcon>
          <GitBranchIcon />
        </TraceIcon>
        <TraceTitle>Created branch feature/sidebar</TraceTitle>
      </TraceLine>
    </Trace>
  )
}
