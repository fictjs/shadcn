import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText } from '@/lib/hooks/use-chat'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'
import { Spinner } from '@/components/ui/spinner'
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

const question = "What should we review in the preview build?"
const script = createChat().user(question).assistant(({ writer }) => {
  writer.tool('Read build log', { dynamic: true, input: {"job": "preview"} }).sleep(450).output("Cache restored · 4.2s")
  writer.tool('Inspect bundle', { dynamic: true, input: {"format": "gzip"} }).sleep(450).output("Largest asset · vendor.js")
  writer.tool('Find imports', { dynamic: true, input: {"query": "vendor"} }).sleep(450).output("src/main.tsx · line 6")
  writer.text("Review the shared imports in src/main.tsx.")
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
  function response() {
    const message = chat.lastMessage()
    return message?.role === 'assistant' ? getMessageText(message) : ''
  }
  return (
    <MessageGroup class="w-full max-w-md gap-4 text-sm">
      <Message align="end">
        <MessageContent><Bubble align="end" variant="muted"><BubbleContent>{question}</BubbleContent></Bubble></MessageContent>
      </Message>
      <Message>
        <MessageContent class="gap-3">
          <Trace class="max-w-md">
            <TraceCollapsible defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine><TraceIcon>▤</TraceIcon><TraceTitle>{busy() ? 'Checking the build' : 'Build activity'}</TraceTitle><TraceDescription>{tools().length} tools</TraceDescription></TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <Trace class="max-w-md">
                  {tools().map(part => (
                    <TraceCollapsible key={part.toolCallId}>
                      <TraceCollapsibleTrigger>
                        <TraceLine status={part.state === 'output-error' ? 'error' : part.state === 'output-available' ? undefined : 'running'}>
                          <TraceIcon>{part.state === 'output-error' ? '!' : part.state === 'output-available' ? '✓' : <Spinner />}</TraceIcon>
                          <TraceTitle>{part.toolName}</TraceTitle>
                          <TraceDescription>{part.state}</TraceDescription>
                        </TraceLine>
                      </TraceCollapsibleTrigger>
                      <TraceCollapsibleContent>
                        <CodeBlock size="sm">
                          <CodeBlockContent wrap>{part.state === 'output-error' ? part.errorText : String(part.output ?? 'Running…')}</CodeBlockContent>
                        </CodeBlock>
                      </TraceCollapsibleContent>
                    </TraceCollapsible>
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
