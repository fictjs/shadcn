import { $state } from 'fict'
import { Markdown } from '@/components/ui/markdown'
import { Button } from '@/components/ui/button'

export default function CodeBlockMarkdownExample() {
  const source = 'You can type a **task** like this.\n\n~~~ts\ntype Task = { title: string }'
  let finished = $state(false)
  return (
    <div class="w-full max-w-lg space-y-4">
      <Markdown value={finished ? source + '\n~~~' : source} isAnimating={!finished} />
      <Button variant="outline" onClick={() => { finished = !finished }}>
        {finished ? 'Restart example' : 'Finish response'}
      </Button>
    </div>
  )
}
