import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import { TerminalIcon } from '@/lib/example-icons'

export default function CodeBlockAnsiExample() {
  const output = '\u001b[32m✓\u001b[0m render.test.ts (14 tests)\n\u001b[31m✗\u001b[0m export.test.ts (1 failed)'
  const plain = '✓ render.test.ts (14 tests)\n✗ export.test.ts (1 failed)'
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle class="flex items-center gap-2">
          <TerminalIcon class="size-4 shrink-0" />
          Terminal
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={plain} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent value={output} language="ansi" wrap />
    </CodeBlock>
  )
}
