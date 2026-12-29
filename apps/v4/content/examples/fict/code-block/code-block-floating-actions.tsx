import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton } from '@/components/ui/code-block'

export default function CodeBlockFloatingActionsExample() {
  const code = 'function total(items: number[]) {\n  return items.reduce((sum, item) => sum + item, 0)\n}'
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockActions class="absolute end-2 top-2 rounded bg-background">
        <CodeBlockCopyButton value={code} />
      </CodeBlockActions>
      <CodeBlockContent class="pe-12" value={code} language="ts" />
    </CodeBlock>
  )
}
