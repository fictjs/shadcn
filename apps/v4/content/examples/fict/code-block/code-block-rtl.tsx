import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/code-block'

export default function CodeBlockRtlExample() {
  const command = 'pnpm install\npnpm dev'
  return (
    <CodeBlock class="max-w-lg" dir="rtl" lang="ar">
      <CodeBlockHeader>
        <CodeBlockTitle>تشغيل المشروع</CodeBlockTitle>
        <CodeBlockActions><CodeBlockCopyButton value={command} /></CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent value={command} language="sh" lineNumbers />
    </CodeBlock>
  )
}
