import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText } from '@/lib/hooks/use-chat'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'
import { Spinner } from '@/components/ui/spinner'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import { CircleCheckIcon } from '@/lib/component-icons'

const question = 'Which stage took longest?'
const script = createChat()
  .user(question)
  .assistant(({ writer }) => {
    writer.reasoning('The build finished in 18 seconds. Uploading the preview assets took 92 seconds.', { delayMs: 38 })
    writer.sleep(260)
    writer.text('The upload was the slowest stage.')
  })

export default function ReasoningDemoExample() {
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
  function summary() {
    return chat.lastMessage()?.parts.find(part => part.type === 'reasoning')
  }
  function running() {
    return busy() && summary()?.state !== 'done'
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
            <TraceCollapsible defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>{running() ? <Spinner /> : <CircleCheckIcon />}</TraceIcon>
                  <TraceTitle>{running() ? 'Reading timings' : 'Timing summary'}</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <p class="whitespace-pre-line">{summary()?.text}</p>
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
