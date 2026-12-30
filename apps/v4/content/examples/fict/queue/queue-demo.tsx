import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText, type UIMessage } from '@/lib/hooks/use-chat'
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
import { Circle, CircleCheckIcon, CircleDotIcon, ListChecksIcon, ListTodoIcon } from '@/lib/example-icons'

type ProgressMessage = UIMessage<unknown, { queue: { done: number } }>

const steps = ['Correct the focus ring', 'Add keyboard tests', 'Update the registry', 'Publish a preview']

const question = 'Prepare the preview for review.'
const script = createChat<ProgressMessage>()
  .user(question)
  .assistant(({ writer }) => {
    for (let done = 0; done <= steps.length; done++) {
      writer.data({ type: 'data-queue', id: 'progress', data: { done } })
      if (done < steps.length) writer.sleep(380)
    }
    writer.text('All four items are complete.')
  })

export default function QueueDemoExample() {
  const chat = useChat<ProgressMessage>({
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
  function done() {
    const part = chat.lastMessage()?.parts.find(part => part.type === 'data-queue')
    return part?.data.done ?? 0
  }
  function answer() {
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
                  <TraceIcon>
                    <ListTodoIcon />
                  </TraceIcon>
                  <TraceTitle>{steps.length - done()} to do</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <Trace>
                  {steps.slice(done()).map((step, index) => (
                    <TraceLine key={step} status={index === 0 && busy() ? 'running' : 'pending'}>
                      <TraceIcon>{index === 0 && busy() ? <CircleDotIcon /> : <Circle />}</TraceIcon>
                      <TraceTitle>{step}</TraceTitle>
                    </TraceLine>
                  ))}
                  {done() === steps.length && <span>Nothing left to do</span>}
                </Trace>
              </TraceCollapsibleContent>
            </TraceCollapsible>
            <TraceCollapsible defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>
                    <ListChecksIcon />
                  </TraceIcon>
                  <TraceTitle>{done()} completed</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <Trace>
                  {steps.slice(0, done()).map(step => (
                    <TraceLine key={step}>
                      <TraceIcon>
                        <CircleCheckIcon />
                      </TraceIcon>
                      <TraceTitle>{step}</TraceTitle>
                    </TraceLine>
                  ))}
                </Trace>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
          {answer() && <p>{answer()}</p>}
        </MessageContent>
      </Message>
      {chat.error() && <p role="alert">{chat.error()?.message}</p>}
      <Button size="sm" class="w-fit" variant="outline" onClick={replay} disabled={busy()}>
        {busy() ? 'Replaying…' : 'Replay'}
      </Button>
    </MessageGroup>
  )
}
