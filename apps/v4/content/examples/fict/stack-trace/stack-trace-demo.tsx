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
import { FileCodeIcon, LayersIcon, TerminalIcon } from '@/lib/example-icons'

const question = 'Where did the table preview fail?'
const script = createChat()
  .user(question)
  .assistant(({ writer }) => {
    writer
      .tool('preview', { dynamic: true, input: { route: '/reports' } })
      .sleep(450)
      .error(
        'RangeError: Invalid time value\n    at Date.toISOString (native)\n    at formatDate (src/dates.ts:8:17)\n    at renderRow (src/table.tsx:21:9)',
      )
    writer.text('The invalid date reaches formatDate in src/dates.ts.')
  })

export default function StackTraceDemoExample() {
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
  function error() {
    const part = chat.lastMessage()?.parts.find(part => part.type === 'dynamic-tool')
    return part?.state === 'output-error' ? part.errorText : ''
  }
  function frames() {
    return error()
      .split('\n')
      .filter(line => line.trim().startsWith('at '))
  }
  const internal = (line: string) => /node_modules|node:|\(native\)/.test(line)
  const runtime = () => frames().filter(internal)
  const application = () => frames().filter(line => !internal(line))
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
            <TraceCollapsible defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine status={error() ? 'error' : 'running'}>
                  <TraceIcon>{error() ? <TerminalIcon /> : <Spinner />}</TraceIcon>
                  <TraceTitle>{error()?.split('\n')[0] || 'Running preview'}</TraceTitle>
                  <TraceDescription>{frames().length} frames</TraceDescription>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <Trace>
                  {application().map((line, index) => (
                    <TraceLine key={index}>
                      <TraceIcon>
                        <FileCodeIcon />
                      </TraceIcon>
                      <TraceTitle class="font-mono text-xs">{line.trim()}</TraceTitle>
                    </TraceLine>
                  ))}
                  {runtime().length > 0 && (
                    <TraceCollapsible>
                      <TraceCollapsibleTrigger>
                        <TraceLine>
                          <TraceIcon>
                            <LayersIcon />
                          </TraceIcon>
                          <TraceTitle>
                            {runtime().length} framework {runtime().length === 1 ? 'frame' : 'frames'}
                          </TraceTitle>
                        </TraceLine>
                      </TraceCollapsibleTrigger>
                      <TraceCollapsibleContent>
                        <CodeBlock size="sm">
                          <CodeBlockContent wrap value={runtime().join('\n')} />
                        </CodeBlock>
                      </TraceCollapsibleContent>
                    </TraceCollapsible>
                  )}
                </Trace>
              </TraceCollapsibleContent>
            </TraceCollapsible>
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
