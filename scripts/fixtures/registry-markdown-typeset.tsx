import '@fictjs/shadcn-typeset/typeset.css'
import { createSignal } from 'fict/advanced'
import { Markdown } from '@/components/ui/markdown'

export default function Article() {
  const text = createSignal('# Notes\n\nFirst block.\n\nProject delivery date | Deployment environment\n--- | ---\nToday | Preview')
  return (
    <div style={{ width: '220px' }}>
      <Markdown typeset class="typeset-article" value={text} mode="streaming" />
      <button onClick={() => text(text() + '\n\nA second block.')}>Append</button>
      <Markdown value="## A regular message" />
    </div>
  )
}
