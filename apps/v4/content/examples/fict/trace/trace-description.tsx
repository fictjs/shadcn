import { Trace, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'
import { FilePenIcon, SearchIcon, TerminalIcon } from '@/lib/example-icons'

export default function TraceDescriptionExample() {
  return (
    <Trace class="max-w-md">
      <TraceLine>
        <TraceIcon>
          <SearchIcon />
        </TraceIcon>
        <TraceTitle>Searched workspace</TraceTitle>
        <TraceDescription>16 results</TraceDescription>
      </TraceLine>
      <TraceLine>
        <TraceIcon>
          <FilePenIcon />
        </TraceIcon>
        <TraceTitle>Edited config.ts</TraceTitle>
        <TraceDescription>+1 −1</TraceDescription>
      </TraceLine>
      <TraceLine>
        <TraceIcon>
          <TerminalIcon />
        </TraceIcon>
        <TraceTitle>Built project</TraceTitle>
        <TraceDescription>2.1s</TraceDescription>
      </TraceLine>
    </Trace>
  )
}
