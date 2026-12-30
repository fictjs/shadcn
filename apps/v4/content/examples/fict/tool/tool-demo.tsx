import type { DynamicToolUIPart } from 'ai/ui'
import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText } from '@/lib/hooks/use-chat'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'
import { Spinner } from '@/components/ui/spinner'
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

const question = 'Is a preview running?'
const script = createChat()
  .user(question)
  .assistant(({ writer }) => {
    writer
      .tool('Read project', { dynamic: true, input: { path: 'package.json' } })
      .sleep(450)
      .output('Found build and test scripts.')
    writer
      .tool('Check preview', { dynamic: true, input: { port: 4173 } })
      .sleep(450)
      .error('Preview server offline')
    writer.text('Start the preview to continue.')
  })

function ToolRow(props: { part: DynamicToolUIPart }) {
  const { part } = props
  return (
    <TraceCollapsible>
      <TraceCollapsibleTrigger>
        <TraceLine
          status={part.state === 'output-error' ? 'error' : part.state === 'output-available' ? undefined : 'running'}
        >
          <TraceIcon>
            <TerminalIcon />
          </TraceIcon>
          <TraceTitle>{part.toolName}</TraceTitle>
          <TraceDescription>
            {part.state === 'output-error' ? 'Failed' : part.state === 'output-available' ? 'Complete' : 'Running'}
          </TraceDescription>
          {part.state !== 'output-error' && part.state !== 'output-available' && <Spinner />}
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <code class="break-words">{JSON.stringify(part.input)}</code>
        <CodeBlock size="sm">
          <CodeBlockContent wrap>
            {part.state === 'output-error' ? part.errorText : String(part.output ?? 'Running…')}
          </CodeBlockContent>
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

export default function ToolDemoExample() {
  const chat = useChat({
    messages: script.get(),
    transport: script.transport({ delayMs: 16 }),
  })
  const busy = () => chat.status() === 'submitted' || chat.status() === 'streaming'
  function replay() {
    if (busy()) return
    chat.clearError()
    chat.setMessages([])
    void chat.sendMessage({ text: question })
  }
  function tools() {
    return chat.lastMessage()?.parts.filter(part => part.type === 'dynamic-tool') ?? []
  }
  function response() {
    const message = chat.lastMessage()
    return message?.role === 'assistant' ? getMessageText(message) : ''
  }
  return (
    <MessageGroup class="w-full max-w-md gap-4 text-sm">
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>{question}</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageContent class="gap-3">
          <Trace class="max-w-md">
            {tools().map(part => (
              <ToolRow key={part.toolCallId} part={part} />
            ))}
          </Trace>
          {response() && <p>{response()}</p>}
        </MessageContent>
      </Message>
      {chat.error() && <p role="alert">{chat.error()?.message}</p>}
      <Button size="sm" class="w-fit" variant="outline" onClick={replay} disabled={busy()}>
        {busy() ? 'Replaying…' : 'Replay'}
      </Button>
    </MessageGroup>
  )
}
