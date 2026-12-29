import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

export default function TraceOpenExample() {
  let open = $state(false)
  function change(next: boolean) { open = next }
  return (
    <Trace class="max-w-md">
      <Button size="sm" variant="outline" class="w-fit" aria-expanded={open} onClick={() => { open = !open }}>
        {open ? 'Hide output' : 'Show output'}
      </Button>
      <TraceCollapsible open={open} onOpenChange={change}>
        <TraceCollapsibleTrigger>
          <TraceLine><TraceIcon>›_</TraceIcon><TraceTitle>Ran pnpm test</TraceTitle></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm">
            <CodeBlockContent wrap>6 test files passed · 38 tests passed</CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
