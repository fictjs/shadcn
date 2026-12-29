import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/code-block'

export default function CodeBlockHighlightingExample() {
  const code = 'function total(items: number[]) {\n  return items.reduce((sum, item) => sum + item, 0)\n}'
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>TypeScript</CodeBlockTitle>
        <CodeBlockActions><CodeBlockCopyButton value={code} /></CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent value={code} language="ts" />
    </CodeBlock>
  )
}
