import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/code-block'

export default function CodeBlockActionsExample() {
  const logs = 'Compiled 39 files into dist/index.js and generated declarations in dist/index.d.ts in 0.45s'
  let wrapped = $state(false)
  function download() {
    const url = URL.createObjectURL(new Blob([logs], { type: 'text/plain' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'build.log'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>Terminal</CodeBlockTitle>
        <CodeBlockActions>
          <Button variant="ghost" size="xs" aria-pressed={wrapped} onClick={() => { wrapped = !wrapped }}>Wrap</Button>
          <Button variant="ghost" size="xs" onClick={download}>Download</Button>
          <CodeBlockCopyButton value={logs} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent value={logs} language="sh" wrap={wrapped} />
    </CodeBlock>
  )
}
