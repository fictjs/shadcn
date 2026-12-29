import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function TraceGroupExample() {
  return (
    <Trace class="max-w-md">
      <TraceLine><TraceIcon>⌕</TraceIcon><TraceTitle>Searched for sidebar usage</TraceTitle></TraceLine>
      <TraceLine><TraceIcon>▤</TraceIcon><TraceTitle>Read 4 files</TraceTitle></TraceLine>
      <TraceLine><TraceIcon>›_</TraceIcon><TraceTitle>Ran the build</TraceTitle></TraceLine>
    </Trace>
  )
}
