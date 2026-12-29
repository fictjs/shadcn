import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/code-block'

export default function CodeBlockHeightExample() {
  const logs = Array.from({ length: 30 }, (_, i) => 'Compiled module ' + (i + 1)).join('\n')
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>Build log</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent class="max-h-48 scroll-fade-y" lineNumbers value={logs} />
    </CodeBlock>
  )
}
