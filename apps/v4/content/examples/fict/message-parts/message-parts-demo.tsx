import { $state } from 'fict'
import { createMessageParts, MessageParts, type MessagePartComponents } from '@/components/ui/message-parts'
import { Button } from '@/components/ui/button'

const message = {
  role: 'assistant',
  parts: [
    { type: 'text', text: 'Your shipment will arrive on Friday.' },
    { type: 'tool-shipping', text: 'Checked the delivery estimate.' },
    { type: 'data-tracking', text: 'Tracking ID 0472' },
  ],
}

const components: MessagePartComponents<(typeof message.parts)[number], typeof message> = {
  text: ({ part }) => <p>{part.text}</p>,
  tools: { shipping: ({ part }) => <span class="text-xs text-muted-foreground">{part.text}</span> },
  dataTypes: { tracking: ({ part }) => <code class="font-mono text-xs">{part.text}</code> },
}

export default function MessagePartsDemoExample() {
  let protocol = $state(false)
  const parts = () => createMessageParts(message, { order: protocol ? 'protocol' : 'role' })
  return (
    <section class="grid w-full max-w-md gap-3 rounded-lg border p-4">
      <div aria-live="polite" class="grid gap-2 text-sm">
        <MessageParts parts={parts()} components={components} />
      </div>
      <Button variant="outline" aria-pressed={protocol} onClick={() => { protocol = !protocol }}>
        {protocol ? 'Use display order' : 'Use original order'}
      </Button>
    </section>
  )
}
