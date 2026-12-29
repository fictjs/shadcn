import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/code-block'

export default function CodeBlockWrapExample() {
  const source = JSON.stringify({ name: 'demo', private: true, description: 'A long line that stays readable even in a narrow message.' })
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>package.json</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent wrap value={source} language="json" />
    </CodeBlock>
  )
}
