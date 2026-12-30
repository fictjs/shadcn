import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, type UIMessage } from '@/lib/hooks/use-chat'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import { BrainIcon } from '@/lib/example-icons'

const question = 'Can we ship the docs update?'
const script = createChat()
  .user(question)
  .assistant(({ writer }) => {
    writer.reasoning('The preview build passed and all 42 internal links are valid.')
    writer.sleep(280)
    writer.text('Yes. The documentation checks passed.')
  })

function Part(props: { part: UIMessage['parts'][number] }) {
  const part = props.part
  if (part.type === 'text') return <p>{part.text}</p>
  if (part.type === 'reasoning') {
    return (
      <Trace>
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine status={part.state === 'streaming' ? 'running' : undefined}>
              <TraceIcon>
                <BrainIcon />
              </TraceIcon>
              <TraceTitle>Review summary</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>{part.text}</TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    )
  }
  return null
}

export default function TraceThinkingExample() {
  const chat = useChat({ transport: script.transport({ delayMs: 12 }) })
  const busy = () => chat.status() === 'streaming' || chat.status() === 'submitted'
  function send() {
    if (busy()) return
    chat.clearError()
    if (chat.messages().length) chat.setMessages([])
    else void chat.sendMessage({ text: question })
  }
  return (
    <MessageGroup class="w-full max-w-md text-sm">
      <Message align="end">
        <MessageContent>
          <Bubble align="end">
            <BubbleContent>{question}</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      {chat.messages().map(message =>
        message.role === 'assistant' ? (
          <Message key={message.id}>
            <MessageContent>
              {message.parts.map((part, i) => (
                <Part key={i} part={part} />
              ))}
            </MessageContent>
          </Message>
        ) : null,
      )}
      {chat.error() && <p role="alert">{chat.error()?.message}</p>}
      <Button class="w-fit" size="sm" variant="outline" disabled={busy()} onClick={send}>
        {busy() ? 'Receiving reply' : chat.messages().length ? 'Reset' : 'Send message'}
      </Button>
    </MessageGroup>
  )
}
