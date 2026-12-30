import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from '@/components/ui/code-block'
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
import { BrainIcon, ChevronRightIcon, FilePenIcon, FileTextIcon, TerminalIcon } from '@/lib/example-icons'

export default function TraceTurnExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <BrainIcon />
            </TraceIcon>
            <TraceTitle>Worked for 3.4s, 1 command failed</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          <Trace class="max-w-md">
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine status="error">
                  <TraceIcon>
                    <TerminalIcon />
                  </TraceIcon>
                  <TraceTitle>Failed to run pnpm test</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <CodeBlock size="sm" variant="destructive">
                  <CodeBlockContent wrap>Request timed out after 500 ms.</CodeBlockContent>
                </CodeBlock>
              </TraceCollapsibleContent>
            </TraceCollapsible>
            <a href="#config-path" class="hover:underline">
              <TraceLine>
                <TraceIcon>
                  <FileTextIcon />
                </TraceIcon>
                <TraceTitle>Read configuration</TraceTitle>
                <TraceDescription>0.2s</TraceDescription>
                <TraceIcon>
                  <ChevronRightIcon class="rtl:-scale-x-100" />
                </TraceIcon>
              </TraceLine>
            </a>
            <p id="config-path" class="text-muted-foreground">
              The request took longer than the 500 ms limit in config.ts.
            </p>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>
                    <FilePenIcon />
                  </TraceIcon>
                  <TraceTitle>Changed timeout</TraceTitle>
                  <TraceDescription>0.5s</TraceDescription>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <CodeBlock size="sm">
                  <CodeBlockHeader>
                    <CodeBlockTitle>config.ts</CodeBlockTitle>
                  </CodeBlockHeader>
                  <CodeBlockContent>
                    <CodeBlockLine variant="removed">- const timeout = 500</CodeBlockLine>
                    <CodeBlockLine variant="added">+ const timeout = 1500</CodeBlockLine>
                  </CodeBlockContent>
                </CodeBlock>
              </TraceCollapsibleContent>
            </TraceCollapsible>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>
                    <TerminalIcon />
                  </TraceIcon>
                  <TraceTitle>Ran tests</TraceTitle>
                  <TraceDescription>2.7s</TraceDescription>
                </TraceLine>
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
