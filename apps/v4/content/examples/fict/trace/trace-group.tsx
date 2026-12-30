import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'
import { FileTextIcon, SearchIcon, TerminalIcon } from '@/lib/example-icons'

export default function TraceGroupExample() {
  return (
    <Trace class="max-w-md">
      <TraceLine>
        <TraceIcon>
          <SearchIcon />
        </TraceIcon>
        <TraceTitle>Searched for sidebar usage</TraceTitle>
      </TraceLine>
      <TraceLine>
        <TraceIcon>
          <FileTextIcon />
        </TraceIcon>
        <TraceTitle>Read 4 files</TraceTitle>
      </TraceLine>
      <TraceLine>
        <TraceIcon>
          <TerminalIcon />
        </TraceIcon>
        <TraceTitle>Ran the build</TraceTitle>
      </TraceLine>
    </Trace>
  )
}
