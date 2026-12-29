import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'

export default function CodeBlockBasicExample() {
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockContent>pnpm dlx @fictjs/shadcn add code-block</CodeBlockContent>
    </CodeBlock>
  )
}
