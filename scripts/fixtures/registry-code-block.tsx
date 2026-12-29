import { createSignal } from 'fict/advanced'
import { CodeBlock, CodeBlockContent, CodeBlockCopyButton, CodeBlockLine } from '@/components/ui/code-block'

export default function Highlight() {
  const language = createSignal('ts')
  const value = createSignal('/* one\n\ncomment */\n')
  return (
    <CodeBlock>
      <CodeBlockCopyButton value={value} />
      <CodeBlockContent lineNumbers startLine={10} value={value} language={language} wrap />
      <button onClick={() => value(value() + 'const tag = "<iframe>"\n')}>Stream</button>
      <button onClick={() => language('unknown')}>Plain</button>
      <button onClick={() => { value('{"ok":true}'); language('json') }}>JSON</button>
      <CodeBlockContent>
        <CodeBlockLine variant="added">+ hello</CodeBlockLine>
        <CodeBlockLine variant="removed">- goodbye</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  )
}
