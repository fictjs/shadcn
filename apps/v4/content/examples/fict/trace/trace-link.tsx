import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function TraceLinkExample() {
  return (
    <Trace class="max-w-md">
      <a href="https://github.com/fictjs/shadcn" target="_blank" rel="noreferrer" class="hover:underline">
        <TraceLine><TraceIcon>↗</TraceIcon><TraceTitle>Reviewed the component registry</TraceTitle></TraceLine>
      </a>
      <a href="https://fictjs.com" target="_blank" rel="noreferrer" class="hover:underline">
        <TraceLine><TraceIcon>↗</TraceIcon><TraceTitle>Read the Fict documentation</TraceTitle></TraceLine>
      </a>
    </Trace>
  )
}
