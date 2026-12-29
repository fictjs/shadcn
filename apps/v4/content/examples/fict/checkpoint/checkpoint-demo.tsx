import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText, type UIMessage } from '@/lib/hooks/use-chat'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Item, ItemActions, ItemContent, ItemTitle } from '@/components/ui/item'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'

type HistoryMessage = UIMessage<unknown, { checkpoint: { label: string } }>

const script = createChat<HistoryMessage>()
  .user('Rename the palette to Lagoon.')
  .assistant(({ writer }) => {
    writer.text('Renamed the palette.')
    writer.data({ type: 'data-checkpoint', id: 'palette', data: { label: 'Lagoon saved' } })
  })
  .user('Update the style guide too.')
  .assistant('Added Lagoon to the style guide.')

export default function CheckpointDemoExample() {
  const chat = useChat<HistoryMessage>({ messages: script.get(), transport: script.transport({ delayMs: 24 }) })
  const busy = () => chat.status() === 'submitted' || chat.status() === 'streaming'
  const next = () => script.next(chat.messages())
  function restore(id: string) {
    if (busy()) return
    const rows = chat.messages()
    const index = rows.findIndex(message => message.id === id)
    if (index >= 0) chat.setMessages(rows.slice(0, index + 1))
  }
  function resume() {
    const question = next()
    if (question && !busy()) void chat.sendMessage(question)
  }
  return (
    <MessageGroup class="w-full max-w-md gap-3 text-sm">
      {chat.messages().map(message => (
        <Message key={message.id} align={message.role === 'user' ? 'end' : 'start'}>
          <MessageContent>
            <Bubble variant={message.role === 'user' ? 'muted' : 'outline'}>
              <BubbleContent>{getMessageText(message)}</BubbleContent>
            </Bubble>
            {message.parts.map(part => part.type === 'data-checkpoint' ? (
              <Item key={part.id} size="sm" variant="outline">
                <ItemContent><ItemTitle>{part.data.label}</ItemTitle></ItemContent>
                <ItemActions>
                  <Button size="sm" variant="outline" disabled={busy() || chat.lastMessage()?.id === message.id} onClick={() => restore(message.id)}>
                    Restore
                  </Button>
                </ItemActions>
              </Item>
            ) : null)}
          </MessageContent>
        </Message>
      ))}
      {next() && <Button class="w-fit" size="sm" onClick={resume} disabled={busy()}>Continue</Button>}
      {chat.error() && <p role="alert">{chat.error()?.message}</p>}
    </MessageGroup>
  )
}
