import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import { DownloadIcon, TerminalIcon, WrapTextIcon } from '@/lib/example-icons'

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
        <CodeBlockTitle class="flex items-center gap-2">
          <TerminalIcon class="size-4 shrink-0" />
          Terminal
        </CodeBlockTitle>
        <CodeBlockActions>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Wrap lines"
            aria-pressed={wrapped}
            onClick={() => {
              wrapped = !wrapped
            }}
          >
            <WrapTextIcon />
          </Button>
          <Button variant="ghost" size="icon-xs" aria-label="Download" onClick={download}>
            <DownloadIcon />
          </Button>
          <CodeBlockCopyButton value={logs} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent value={logs} language="sh" wrap={wrapped} />
    </CodeBlock>
  )
}
