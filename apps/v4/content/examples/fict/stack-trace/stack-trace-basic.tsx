import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function StackTraceBasicExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine status="error"><TraceIcon>!</TraceIcon><TraceTitle>RangeError: Invalid time value</TraceTitle></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm">
            <CodeBlockContent wrap>{"RangeError: Invalid time value\n    at Date.toISOString (native)\n    at formatDate (src/dates.ts:8:17)\n    at renderRow (src/table.tsx:21:9)"}</CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
