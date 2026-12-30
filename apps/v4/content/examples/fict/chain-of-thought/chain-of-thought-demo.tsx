import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText } from '@/lib/hooks/use-chat'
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
import { ArrowUpRightIcon, CircleAlertIcon, CircleCheckIcon, GlobeIcon, LoaderCircleIcon } from '@/lib/example-icons'

const question = 'What should we review in the preview build?'
const script = createChat()
  .user(question)
  .assistant(({ writer }) => {
    writer
      .tool('Read build log', { dynamic: true, input: { job: 'preview' } })
      .sleep(450)
      .output('Cache restored · 4.2s')
    writer
      .tool('Inspect bundle', { dynamic: true, input: { format: 'gzip' } })
      .sleep(450)
      .output('Largest asset · vendor.js')
    writer
      .tool('Find imports', { dynamic: true, input: { query: 'vendor' } })
      .sleep(450)
      .output('src/main.tsx · line 6')
    writer.sourceUrl({ url: 'https://vite.dev/guide/build', title: 'Vite production builds' })
    writer.sourceUrl({ url: 'https://vite.dev/guide/performance', title: 'Vite performance' })
    writer.text('Review the shared imports in src/main.tsx.')
  })

export default function ChainOfThoughtDemoExample() {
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
  const sources = () =>
    chat
      .lastMessage()
      ?.parts.filter(part => part.type === 'source-url')
      .filter(part => part.url.startsWith('https://')) ?? []
  const failed = () => tools().some(part => part.state === 'output-error')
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
                <TraceLine status={busy() ? 'running' : failed() ? 'error' : undefined}>
                  <TraceIcon>
                    {busy() ? (
                      <LoaderCircleIcon class="motion-safe:animate-spin" />
                    ) : failed() ? (
                      <CircleAlertIcon />
                    ) : (
                      <CircleCheckIcon />
                    )}
                  </TraceIcon>
                  <TraceTitle>{busy() ? 'Checking the build' : 'Build activity'}</TraceTitle>
                  <TraceDescription>{tools().length} tools</TraceDescription>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                <Trace class="max-w-md">
                  {tools().map(part => (
                    <TraceCollapsible key={part.toolCallId}>
                      <TraceCollapsibleTrigger>
                        <TraceLine
                          status={
                            part.state === 'output-error'
                              ? 'error'
                              : part.state === 'output-available'
                                ? undefined
                                : 'running'
                          }
                        >
                          <TraceIcon>
                            {part.state === 'output-error' ? (
                              <CircleAlertIcon />
                            ) : part.state === 'output-available' ? (
                              <CircleCheckIcon />
                            ) : (
                              <LoaderCircleIcon class="motion-safe:animate-spin" />
                            )}
                          </TraceIcon>
                          <TraceTitle>{part.toolName}</TraceTitle>
                          <TraceDescription>
                            {part.state === 'output-error'
                              ? 'Failed'
                              : part.state === 'output-available'
                                ? 'Complete'
                                : 'Running'}
                          </TraceDescription>
                        </TraceLine>
                      </TraceCollapsibleTrigger>
                      <TraceCollapsibleContent>
                        <CodeBlock size="sm">
                          <CodeBlockContent wrap>
                            {part.state === 'output-error' ? part.errorText : String(part.output ?? 'Running…')}
                          </CodeBlockContent>
                        </CodeBlock>
                      </TraceCollapsibleContent>
                    </TraceCollapsible>
                  ))}
                  {sources().map(source => (
                    <a key={source.url} href={source.url} target="_blank" rel="noreferrer" class="hover:underline">
                      <TraceLine>
                        <TraceIcon>
                          <GlobeIcon />
                        </TraceIcon>
                        <TraceTitle>{source.title ?? source.url}</TraceTitle>
                        <TraceIcon>
                          <ArrowUpRightIcon />
                        </TraceIcon>
                        <span class="sr-only"> (opens in a new tab)</span>
                      </TraceLine>
                    </a>
                  ))}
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
