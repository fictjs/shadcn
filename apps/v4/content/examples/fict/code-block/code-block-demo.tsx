import { useHighlightedCode } from '@/lib/hooks/use-highlighted-code'
import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import { DownloadIcon, FileCodeIcon, WrapTextIcon } from '@/lib/example-icons'

export default function CodeBlockDemo() {
  const value = `export function greeting(name: string) {
  const recipient = name.trim() || "friend"
  return "Hello, " + recipient + "! Your workspace is ready. Open the dashboard to get started."
}`
  const lines = useHighlightedCode(value, 'ts')
  let wrapped = $state(false)
  function download() {
    const url = URL.createObjectURL(new Blob([value], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'greeting.ts'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle class="flex items-center gap-2">
          <FileCodeIcon class="size-4 shrink-0" />
          <span class="truncate">greeting.ts</span>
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
          <CodeBlockCopyButton value={value} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent wrap={wrapped} lineNumbers>
        {lines().map((line, index) => (
          <CodeBlockLine key={index} variant={index === 2 ? 'highlighted' : 'default'}>
            {line}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}
