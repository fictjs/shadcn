import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from '@/components/ui/code-block'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Trace, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function TraceCommitExample() {
  return (
    <Trace class="max-w-md">
      <Sheet>
        <SheetTrigger asChild>
          <button type="button" class="w-fit text-start hover:underline">
            <TraceLine><TraceIcon>⑂</TraceIcon><TraceTitle>Updated timeout</TraceTitle><TraceDescription>1 file changed</TraceDescription></TraceLine>
          </button>
        </SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Update request timeout</SheetTitle>
            <SheetDescription>1 addition and 1 deletion in config.ts</SheetDescription>
          </SheetHeader>
          <div class="grid gap-2 px-4 text-sm">
            <CodeBlock size="sm">
              <CodeBlockHeader><CodeBlockTitle>config.ts</CodeBlockTitle></CodeBlockHeader>
              <CodeBlockContent>
                <CodeBlockLine variant="removed">- const timeout = 500</CodeBlockLine>
                <CodeBlockLine variant="added">+ const timeout = 1500</CodeBlockLine>
              </CodeBlockContent>
            </CodeBlock>
          </div>
        </SheetContent>
      </Sheet>
    </Trace>
  )
}
