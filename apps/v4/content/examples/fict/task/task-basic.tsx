import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import { ArrowUpRightIcon, CircleCheckIcon, SearchIcon } from '@/lib/example-icons'

export default function TaskBasicExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <CircleCheckIcon />
            </TraceIcon>
            <TraceTitle>Located the settings panel</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace class="max-w-md">
            <TraceLine>
              <TraceIcon>
                <SearchIcon />
              </TraceIcon>
              <TraceTitle>Searched for the panel</TraceTitle>
            </TraceLine>
            <a class="hover:underline" href="https://github.com/fictjs/shadcn" target="_blank" rel="noreferrer">
              <TraceLine>
                <TraceIcon>
                  <ArrowUpRightIcon />
                </TraceIcon>
                <TraceTitle>Reviewed the repository</TraceTitle>
              </TraceLine>
            </a>
            <TraceLine>
              <TraceIcon>
                <CircleCheckIcon />
              </TraceIcon>
              <TraceTitle>Found 3 imports</TraceTitle>
            </TraceLine>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
