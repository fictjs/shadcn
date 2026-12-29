import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'

export default function CodeBlockSizeExample() {
  return (
    <div class="w-full max-w-md space-y-4">
      <CodeBlock><CodeBlockContent>pnpm start</CodeBlockContent></CodeBlock>
      <CodeBlock size="sm"><CodeBlockContent>pnpm start</CodeBlockContent></CodeBlock>
    </div>
  )
}
