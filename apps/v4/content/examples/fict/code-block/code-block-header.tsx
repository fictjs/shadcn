import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import { TerminalIcon } from '@/lib/example-icons'

export default function CodeBlockHeaderExample() {
  const command = 'pnpm install --frozen-lockfile'
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle class="flex items-center gap-2">
          <TerminalIcon class="size-4 shrink-0" />
          Install dependencies
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={command} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent value={command} language="sh" />
    </CodeBlock>
  )
}
