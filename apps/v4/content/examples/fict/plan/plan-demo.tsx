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
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import { Circle, CircleCheckIcon, CircleDotIcon, RouteIcon } from '@/lib/example-icons'

type ProgressMessage = UIMessage<unknown, { plan: { done: number } }>

const steps = ['Read the current theme', 'Update the palette', 'Verify contrast', 'Build the docs']

const question = 'Apply the new color palette to the documentation.'
const script = createChat<ProgressMessage>()
  .user(question)
  .assistant(({ writer }) => {
    for (let done = 0; done <= steps.length; done++) {
      writer.data({ type: 'data-plan', id: 'progress', data: { done } })
      if (done < steps.length) writer.sleep(380)
    }
    writer.text('The new palette is ready to preview.')
  })

export default function PlanDemoExample() {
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
    const part = chat.lastMessage()?.parts.find(part => part.type === 'data-plan')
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
                    <RouteIcon />
                  </TraceIcon>
                  <TraceTitle>Update theme</TraceTitle>
                  <TraceDescription>
                    {done()} of {steps.length}
                  </TraceDescription>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <Trace>
                  {steps.map((step, index) => (
                    <TraceLine
                      key={step}
                      status={index < done() ? undefined : index === done() && busy() ? 'running' : 'pending'}
                    >
                      <TraceIcon>
                        {index < done() ? (
                          <CircleCheckIcon />
                        ) : index === done() && busy() ? (
                          <CircleDotIcon />
                        ) : (
                          <Circle />
                        )}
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
