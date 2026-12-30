import { CodeBlock, CodeBlockContent, CodeBlockLine } from '@/components/ui/code-block'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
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
import { ChevronRightIcon, FilePenIcon, FilePlusIcon, GitCommitHorizontalIcon } from '@/lib/example-icons'

const files = [
  {
    path: 'config.ts',
    title: 'Updated timeout',
    added: false,
    changes: ['- const timeout = 500', '+ const timeout = 1500'],
  },
  { path: 'config.test.ts', title: 'Added timeout test', added: true, changes: ['+ expect(timeout).toBe(1500)'] },
]
export default function TraceCommitExample() {
  return (
    <Trace class="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <GitCommitHorizontalIcon />
            </TraceIcon>
            <TraceTitle>Increased request timeout</TraceTitle>
            <TraceDescription>2 files changed</TraceDescription>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {files.map(file => (
              <Sheet key={file.path}>
                <SheetTrigger asChild>
                  <button type="button" class="w-fit max-w-full text-start hover:underline">
                    <TraceLine>
                      <TraceIcon>{file.added ? <FilePlusIcon /> : <FilePenIcon />}</TraceIcon>
                      <TraceTitle>{file.title}</TraceTitle>
                      <TraceDescription class="font-mono">{file.added ? '+1' : '+1 −1'}</TraceDescription>
                      <TraceIcon>
                        <ChevronRightIcon class="rtl:-scale-x-100" />
                      </TraceIcon>
                    </TraceLine>
                  </button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle class="font-mono">{file.path}</SheetTitle>
                    <SheetDescription>{file.added ? 'Added 1 line' : '1 addition and 1 deletion'}</SheetDescription>
                  </SheetHeader>
                  <div class="grid gap-2 px-4 text-sm">
                    <CodeBlock size="sm">
                      <CodeBlockContent>
                        {file.changes.map(line => (
                          <CodeBlockLine key={line} variant={line.startsWith('+') ? 'added' : 'removed'}>
                            {line}
                          </CodeBlockLine>
                        ))}
                      </CodeBlockContent>
                    </CodeBlock>
                  </div>
                </SheetContent>
              </Sheet>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
