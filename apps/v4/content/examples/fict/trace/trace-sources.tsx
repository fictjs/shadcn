import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import { ArrowUpRightIcon, GlobeIcon } from '@/lib/example-icons'

export default function TraceSourcesExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <GlobeIcon />
            </TraceIcon>
            <TraceTitle>Read 2 sources</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <a class="block underline" href="https://fictjs.com" target="_blank" rel="noreferrer">
            <TraceLine>
              <TraceIcon>
                <GlobeIcon />
              </TraceIcon>
              <TraceTitle>Fict documentation</TraceTitle>
              <TraceIcon>
                <ArrowUpRightIcon />
              </TraceIcon>
              <span class="sr-only"> (opens in a new tab)</span>
            </TraceLine>
          </a>
          <a class="block underline" href="https://github.com/fictjs/shadcn" target="_blank" rel="noreferrer">
            <TraceLine>
              <TraceIcon>
                <GlobeIcon />
              </TraceIcon>
              <TraceTitle>Fict shadcn source</TraceTitle>
              <TraceIcon>
                <ArrowUpRightIcon />
              </TraceIcon>
              <span class="sr-only"> (opens in a new tab)</span>
            </TraceLine>
          </a>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
