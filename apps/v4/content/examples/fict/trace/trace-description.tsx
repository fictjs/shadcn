import { Trace, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function TraceDescriptionExample() {
  return (
    <Trace class="max-w-md">
      <TraceLine><TraceIcon>⌕</TraceIcon><TraceTitle>Searched workspace</TraceTitle><TraceDescription>16 results</TraceDescription></TraceLine>
      <TraceLine><TraceIcon>✎</TraceIcon><TraceTitle>Edited config.ts</TraceTitle><TraceDescription>+1 −1</TraceDescription></TraceLine>
      <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Built project</TraceTitle><TraceDescription>2.1s</TraceDescription></TraceLine>
    </Trace>
  )
}
