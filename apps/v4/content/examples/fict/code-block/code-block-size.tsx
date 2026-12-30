import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import { TerminalIcon } from '@/lib/example-icons'

export default function CodeBlockSizeExample() {
  const command = 'pnpm install\npnpm dev'
  const sizes = ['default', 'sm'] as const
  return (
    <div class="w-full max-w-md space-y-4">
      {sizes.map(size => (
        <CodeBlock key={size} size={size}>
          <CodeBlockHeader>
            <CodeBlockTitle class="flex items-center gap-2">
              <TerminalIcon class="size-4" />
              Terminal
            </CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={command} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent value={command} language="sh" />
        </CodeBlock>
      ))}
    </div>
  )
}
