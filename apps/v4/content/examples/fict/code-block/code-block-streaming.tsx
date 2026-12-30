import { $state, onDestroy } from 'fict'
import { Button } from '@/components/ui/button'
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import { RotateCcwIcon } from '@/lib/example-icons'

export default function CodeBlockStreamingExample() {
  const code = 'function total(items: number[]) {\n  return items.reduce((sum, item) => sum + item, 0)\n}'
  let position = $state(code.length)
  const streamed = () => code.slice(0, position)
  let timer: ReturnType<typeof setInterval> | undefined
  function replay() {
    position = 0
    timer = setInterval(() => {
      position = Math.min(code.length, position + 3)
      if (position === code.length) clearInterval(timer)
    }, 32)
  }
  onDestroy(() => clearInterval(timer))
  return (
    <CodeBlock class="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>sum.ts</CodeBlockTitle>
        <CodeBlockActions>
          <Button size="xs" variant="outline" disabled={position < code.length} onClick={replay}>
            <RotateCcwIcon />
            Replay
          </Button>
          <CodeBlockCopyButton value={code} disabled={position < code.length} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent value={streamed} language="ts" lineNumbers />
    </CodeBlock>
  )
}
