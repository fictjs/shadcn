import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import { CircleXIcon, FileCodeIcon, LayersIcon } from '@/lib/example-icons'

export default function StackTraceFramesExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine status="error">
            <TraceIcon>
              <CircleXIcon />
            </TraceIcon>
            <TraceTitle>RangeError: Invalid time value</TraceTitle>
            <TraceDescription>3 frames</TraceDescription>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          <Trace class="max-w-md">
            <TraceLine>
              <TraceIcon>
                <FileCodeIcon />
              </TraceIcon>
              <TraceTitle>formatDate (src/dates.ts:8:17)</TraceTitle>
            </TraceLine>
            <TraceLine>
              <TraceIcon>
                <FileCodeIcon />
              </TraceIcon>
              <TraceTitle>renderRow (src/table.tsx:21:9)</TraceTitle>
            </TraceLine>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>
                    <LayersIcon />
                  </TraceIcon>
                  <TraceTitle>1 framework frame</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <ol class="rounded-md bg-muted p-3 font-mono text-xs">
                  <li>Date.toISOString (native)</li>
                </ol>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
