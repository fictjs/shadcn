import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from '@/components/ui/code-block'
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function TraceTurnExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine><TraceIcon>✓</TraceIcon><TraceTitle>Completed 3 steps</TraceTitle><TraceDescription>3.4s</TraceDescription></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace class="max-w-md">
            <TraceLine><TraceIcon>▤</TraceIcon><TraceTitle>Read configuration</TraceTitle><TraceDescription>0.2s</TraceDescription></TraceLine>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine><TraceIcon>✎</TraceIcon><TraceTitle>Changed timeout</TraceTitle><TraceDescription>0.5s</TraceDescription></TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <CodeBlock size="sm">
                  <CodeBlockHeader><CodeBlockTitle>config.ts</CodeBlockTitle></CodeBlockHeader>
                  <CodeBlockContent>
                    <CodeBlockLine variant="removed">- const timeout = 500</CodeBlockLine>
                    <CodeBlockLine variant="added">+ const timeout = 1500</CodeBlockLine>
                  </CodeBlockContent>
                </CodeBlock>
              </TraceCollapsibleContent>
            </TraceCollapsible>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine><TraceIcon>›_</TraceIcon><TraceTitle>Ran tests</TraceTitle><TraceDescription>2.7s</TraceDescription></TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <CodeBlock size="sm">
                  <CodeBlockContent wrap>6 test files passed · 38 tests passed</CodeBlockContent>
                </CodeBlock>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
