import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/code-block'

export default function CodeBlockTypesetExample() {
  const code = 'function total(items: number[]) {\n  return items.reduce((sum, item) => sum + item, 0)\n}'
  return (
    <article class="typeset w-full max-w-lg space-y-3 text-sm">
      <h3 class="text-lg font-semibold">Adding a list of prices</h3>
      <p>Pass an array of numbers to <code>total</code> to calculate the subtotal.</p>
      <CodeBlock>
        <CodeBlockHeader><CodeBlockTitle>sum.ts</CodeBlockTitle></CodeBlockHeader>
        <CodeBlockContent lineNumbers language="ts" value={code} />
      </CodeBlock>
      <p>Passing an empty array returns zero.</p>
    </article>
  )
}
