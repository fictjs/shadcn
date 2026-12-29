import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from '@/components/ui/code-block'

export default function CodeBlockDiffExample() {
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>config.ts</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent>
        <CodeBlockLine>export const options = &#123;</CodeBlockLine>
        <CodeBlockLine variant="removed">-  retries: 0,</CodeBlockLine>
        <CodeBlockLine variant="added">+  retries: 3,</CodeBlockLine>
        <CodeBlockLine>&#125;</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  )
}
