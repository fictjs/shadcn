import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/code-block'

export default function CodeBlockHeaderExample() {
  const command = 'pnpm install --frozen-lockfile'
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>Install dependencies</CodeBlockTitle>
        <CodeBlockActions><CodeBlockCopyButton value={command} /></CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent value={command} language="sh" />
    </CodeBlock>
  )
}
