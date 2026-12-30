import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, type UIMessage } from '@/lib/hooks/use-chat'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import { TerminalIcon } from '@/lib/example-icons'

const question = 'Check the preview build and screenshots.'
const script = createChat()
  .user(question)
  .assistant(({ writer }) => {
    writer
      .tool('build', { dynamic: true, input: { target: 'preview' } })
      .sleep(250)
      .output('Built 12 pages')
    writer
      .tool('capture', { dynamic: true, input: { viewport: 'mobile' } })
      .sleep(250)
      .error('Preview server offline')
    writer.text('The build passed. Start the preview server to retry the screenshots.')
  })

function Part(props: { part: UIMessage['parts'][number] }) {
  const part = props.part
  if (part.type === 'text') return <p>{part.text}</p>
  if (part.type === 'dynamic-tool') {
    const status = () =>
      part.state === 'output-error' ? 'error' : part.state === 'output-available' ? undefined : 'running'
    return (
      <Trace>
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine status={status()}>
              <TraceIcon>
                <TerminalIcon />
              </TraceIcon>
              <TraceTitle>{part.toolName}</TraceTitle>
              <TraceDescription>{part.state}</TraceDescription>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <CodeBlock size="sm">
              <CodeBlockContent wrap>
                {part.state === 'output-error' ? part.errorText : String(part.output ?? 'Running')}
              </CodeBlockContent>
            </CodeBlock>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    )
  }
  return null
}

export default function TraceToolCallsExample() {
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
