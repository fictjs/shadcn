import { Badge } from '@/components/ui/badge'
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
import { ChevronRightIcon, CircleCheckIcon, FilePenIcon, FileTextIcon, SearchIcon } from '@/lib/example-icons'

export default function TraceStepsExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <SearchIcon />
            </TraceIcon>
            <TraceTitle>Searched for timeout</TraceTitle>
            <TraceDescription>1 match</TraceDescription>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <a href="#timeout-change" class="hover:underline">
            <TraceLine>
              <TraceIcon>
                <FileTextIcon />
              </TraceIcon>
              <TraceTitle>src/config.ts · line 14</TraceTitle>
              <TraceIcon>
                <ChevronRightIcon class="rtl:-scale-x-100" />
              </TraceIcon>
            </TraceLine>
          </a>
        </TraceCollapsibleContent>
      </TraceCollapsible>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger id="timeout-change">
          <TraceLine>
            <TraceIcon>
              <FilePenIcon />
            </TraceIcon>
            <TraceTitle>Edited configuration</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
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
      <TraceLine>
        <TraceIcon>
          <CircleCheckIcon />
        </TraceIcon>
        <TraceTitle>Test suite</TraceTitle>
        <TraceDescription>
          <Badge variant="secondary">Passed</Badge>
        </TraceDescription>
      </TraceLine>
      <TraceLine status="running">
        <TraceIcon>
          <SearchIcon />
        </TraceIcon>
        <TraceTitle>Searching for retry settings</TraceTitle>
      </TraceLine>
    </Trace>
  )
}
