import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/code-block'

export default function CodeBlockDestructiveExample() {
  return (
    <CodeBlock class="max-w-lg" variant="destructive">
      <CodeBlockHeader>
        <CodeBlockTitle>Build failed</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent wrap>Cannot find module './config' in src/app.tsx</CodeBlockContent>
    </CodeBlock>
  )
}
