import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText, type UIMessage } from '@/lib/hooks/use-chat'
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

type BuildMessage = UIMessage<
  unknown,
  { logs: { output: string } },
  {
    run: { input: { command: string }; output: { code: number } }
  }
>
type Run = Extract<BuildMessage['parts'][number], { type: 'tool-run' }>

const commands = [
  { command: 'pnpm lint', lines: ['Checking source', 'No warnings'] },
  { command: 'pnpm build', lines: ['Compiling 2 routes', 'Generated 2 pages', 'Finished in 2.4s'] },
]

const question = 'Run the preview checks.'
const script = createChat<BuildMessage>()
  .user(question)
  .assistant(({ writer }) => {
    for (const { command, lines } of commands) {
      const run = writer.tool('run', { toolCallId: command, input: { command } })
      for (let index = 0; index < lines.length; index++) {
        writer
          .data({ type: 'data-logs', id: command, data: { output: lines.slice(0, index + 1).join('\n') } })
          .sleep(260)
      }
      run.output({ code: 0 })
    }
    writer.text('Both commands finished successfully.')
  })

function CommandRow(props: { part: Run; output: string }) {
  const { part, output } = props
  return (
    <TraceCollapsible defaultOpen>
      <TraceCollapsibleTrigger>
        <TraceLine status={part.state === 'output-available' ? undefined : 'running'}>
          <TraceIcon>
            <TerminalIcon />
          </TraceIcon>
          <TraceTitle>{part.input?.command}</TraceTitle>
          <TraceDescription>
            {part.state === 'output-available' ? 'Exit ' + part.output.code : 'Running'}
          </TraceDescription>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock size="sm">
          <CodeBlockContent wrap>{output}</CodeBlockContent>
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

export default function TerminalDemoExample() {
  const chat = useChat<BuildMessage>({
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
  function runs() {
    return chat.lastMessage()?.parts.filter(part => part.type === 'tool-run') ?? []
  }
  function log(command: string) {
    const parts = chat.lastMessage()?.parts ?? []
    const chunk = parts.find(part => part.type === 'data-logs' && part.id === command)
    return chunk?.type === 'data-logs' ? chunk.data.output : ''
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
            {runs().map(part => (
              <CommandRow key={part.toolCallId} part={part} output={log(part.toolCallId)} />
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
