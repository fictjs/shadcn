import {
  CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton,
  CodeBlockFooter, CodeBlockHeader, CodeBlockTitle,
} from '@/components/ui/code-block'

export default function CodeBlockDemo() {
  const value = 'export function greeting(name: string) {\n  return "Hello, " + name\n}'
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>greeting.ts</CodeBlockTitle>
        <CodeBlockActions><CodeBlockCopyButton value={value} /></CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent value={value} language="ts" lineNumbers />
      <CodeBlockFooter>TypeScript</CodeBlockFooter>
    </CodeBlock>
  )
}
