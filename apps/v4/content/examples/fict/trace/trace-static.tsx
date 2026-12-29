import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function TraceStaticExample() {
  return (
    <Trace class="max-w-md">
      <TraceLine><TraceIcon>⑂</TraceIcon><TraceTitle>Created branch feature/sidebar</TraceTitle></TraceLine>
    </Trace>
  )
}
