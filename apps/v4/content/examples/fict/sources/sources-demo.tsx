import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText } from '@/lib/hooks/use-chat'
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
import { ArrowUpRightIcon, GlobeIcon } from '@/lib/example-icons'

const question = 'Where can I find Fict components?'
const script = createChat()
  .user(question)
  .assistant(({ writer }) => {
    writer.text('Start with the Fict docs and the shadcn registry.')
    writer.sourceUrl({ url: 'https://fictjs.com', title: 'Fict docs' })
    writer.sourceUrl({ url: 'https://github.com/fictjs/shadcn', title: 'Fict shadcn' })
    writer.sourceUrl({ url: 'https://fictjs.com', title: 'Fict docs' })
  })

export default function SourcesDemoExample() {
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
  function sources() {
    const parts = chat.lastMessage()?.parts ?? []
    const urls = parts.filter(part => part.type === 'source-url').filter(part => /^https?:\/\//i.test(part.url))
    return urls.filter((part, index) => urls.findIndex(item => item.url === part.url) === index)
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
          {response() && <p>{response()}</p>}
          <Trace class="max-w-md">
            <TraceCollapsible defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>
                    <GlobeIcon />
                  </TraceIcon>
                  <TraceTitle>Used {sources().length} sources</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <Trace>
                  {sources().map(source => (
                    <a key={source.url} href={source.url} target="_blank" rel="noreferrer" class="hover:underline">
                      <TraceLine>
                        <TraceIcon>
                          <GlobeIcon />
                        </TraceIcon>
                        <TraceTitle>
                          {source.title || source.url}
                          <span class="sr-only"> (opens in a new tab)</span>
                        </TraceTitle>
                        <TraceIcon>
                          <ArrowUpRightIcon />
                        </TraceIcon>
                      </TraceLine>
                    </a>
                  ))}
                </Trace>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
        </MessageContent>
      </Message>
      {chat.error() && <p role="alert">{chat.error()?.message}</p>}
      <Button size="sm" class="w-fit" variant="outline" onClick={replay} disabled={busy()}>
        {busy() ? 'Replaying…' : 'Replay'}
      </Button>
    </MessageGroup>
  )
}
