import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import { ChevronDownIcon } from '@/lib/component-icons'

export default function CodeBlockShowMoreExample() {
  const logs = Array.from({ length: 30 }, (_, i) => 'Compiled module ' + (i + 1)).join('\n')
  let expanded = $state(false)
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>Build log</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={logs} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent
        id="show-more-log"
        class={expanded ? undefined : 'max-h-48 overflow-y-hidden scroll-fade-y'}
        lineNumbers
        value={logs}
      />
      <CodeBlockFooter class="justify-center">
        <Button
          variant="ghost"
          size="sm"
          aria-controls="show-more-log"
          aria-expanded={expanded}
          onClick={() => {
            expanded = !expanded
          }}
        >
          <ChevronDownIcon class={expanded ? 'rotate-180' : ''} />
          {expanded ? 'Show less' : 'Show more'}
        </Button>
      </CodeBlockFooter>
    </CodeBlock>
  )
}
